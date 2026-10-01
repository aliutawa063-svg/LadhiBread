import httpx
import hashlib
import hmac
import json
import uuid

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.order import Order, OrderItem
from app.models.user import User
from app.auth.dependencies import get_current_user
from app.models.product import Product
from app.models.notification import Notification
from app.routers.admin import create_admin_notification


from app.security.payment import (
    PAYSTACK_SECRET_KEY,
    PAYSTACK_BASE_URL,
    PAYSTACK_CALLBACK_URL
)


router = APIRouter(
    prefix="/api/payment",
    tags=["Payment"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()

def process_order_stock(
    order: Order,
    db: Session
):
    if str(order.payment_status) == "Paid":
        return
    
    items = (
        db.query(OrderItem)
        .filter(OrderItem.order_id == order.id)
        .all()
    )

    for item in items:
        product = (
            db.query(Product)
            .filter(Product.id == item.product_id)
            .first()
        )

        if not product:
            raise HTTPException(
                status_code=404,
                detail=f"Product {item.product_id} not found"
            )

        if product.stock < item.quantity:
            raise HTTPException(
                status_code=400,
                detail=f"Not enough stock for {product.name}"
            )

        previous_stock = product.stock

        product.stock -= item.quantity

        if product.stock == 0:
            product.is_available = False

        if previous_stock > 5 and product.stock <= 5:
            create_admin_notification(
                db,
                "Low Stock Alert 📦",
                f"{product.name} is low on stock. Only {product.stock} left.",
                "low_stock",
                product.id
            )

# initialize payment
@router.post("/initialize/{order_id}")
async def initialize_payment(
    order_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    order = (
    db.query(Order)
    .filter(
        Order.id == order_id,
        Order.user_id == current_user.id
    )
    .first()
)

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if str(order.payment_status) == "Paid":
        raise HTTPException(
            status_code=400,
            detail="Order has already been paid"
        )

    user = (
        db.query(User)
        .filter(User.id == order.user_id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    payload = {
    "email": user.email,
    "amount": order.total_amount * 100,
    "currency": "NGN",
    "reference": f"LADHI-{order.id}-{uuid.uuid4().hex[:10].upper()}",
    "callback_url": PAYSTACK_CALLBACK_URL,

    "metadata": {
        "order_id": order.id,
        "user_id": order.user_id
    }
}

    headers = {
        "Authorization": f"Bearer {PAYSTACK_SECRET_KEY}",
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient() as client:

        response = await client.post(
            f"{PAYSTACK_BASE_URL}/transaction/initialize",
            json=payload,
            headers=headers
        )

    data = response.json()

    if not response.is_success or not data.get("status"):
        raise HTTPException(
            status_code=400,
            detail=data.get(
                "message",
                "Failed to initialize payment"
            )
        )

    reference = data["data"]["reference"]

    order.payment_reference = reference

    db.commit()

    return {
        "authorization_url": data["data"]["authorization_url"],
        "access_code": data["data"]["access_code"],
        "reference": reference
    }

# verify payment
@router.get("/verify/{reference}")
async def verify_payment(
    reference: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    order = (
    db.query(Order)
    .filter(
        Order.payment_reference == reference,
        Order.user_id == current_user.id
    )
    .with_for_update()
    .first()
)

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    # Don't process an already-paid order again
    if str(order.payment_status) == "Paid":
        order_count = (
            db.query(Order)
            .filter(
                Order.user_id == current_user.id
            )
            .count()
        )

        return {
            "message": "Payment already verified",
            "payment_status": "Paid",
            "order_id": order.id,
            "order_count": order_count
        }
    
    headers = {
        "Authorization": f"Bearer {PAYSTACK_SECRET_KEY}"
    }

    async with httpx.AsyncClient() as client:

        response = await client.get(
            f"{PAYSTACK_BASE_URL}/transaction/verify/{reference}",
            headers=headers
        )

    data = response.json()

    if not response.is_success or not data.get("status"):
        raise HTTPException(
            status_code=400,
            detail=data.get(
                "message",
                "Payment verification failed"
            )
        )

    transaction = data["data"]

    if transaction.get("reference") != reference:
        raise HTTPException(
            status_code=400,
            detail="Payment reference does not match"
        )

    # Check payment status
    if transaction["status"] != "success":
        return {
            "message": "Payment has not been completed",
            "payment_status": transaction["status"],
            "order_id": order.id
        }

    # Check that the amount paid matches the order
    expected_amount = order.total_amount * 100

    if transaction["amount"] != expected_amount:
        raise HTTPException(
            status_code=400,
            detail="Payment amount does not match order amount"
        )

    # Payment is valid
    process_order_stock(order, db)

    setattr(order, "payment_status", "Paid")

    if bool(current_user.order_notifications):
        notification = Notification(
            user_id=order.user_id,
            title="Payment Confirmed 💳",
            message=f"Payment for order #{order.id} was successful.",
            notification_type="payment"
        )

        db.add(notification)
    create_admin_notification(
        db,
        "Payment Received 💳",
        f"Payment of ₦{order.total_amount:,} received for order #{order.id}.",
        "payment",
        order.id
    )

    db.commit()
    db.refresh(order)

    order_count = (
        db.query(Order)
        .filter(
            Order.user_id == current_user.id
        )
        .count()
    )

    return {
        "message": "Payment verified successfully",
        "payment_status": order.payment_status,
        "order_id": order.id,
        "amount": order.total_amount,
        "order_count": order_count
    }

# Webhook
@router.post("/webhook")
async def paystack_webhook(
    request: Request,
    db: Session = Depends(get_db)
):

    # Get the raw request body
    body = await request.body()

    # Get Paystack's signature
    signature = request.headers.get(
        "x-paystack-signature"
    )

    if not signature:
        raise HTTPException(
            status_code=401,
            detail="Missing Paystack signature"
        )

    # Generate our own signature
    expected_signature = hmac.new(
        PAYSTACK_SECRET_KEY.encode("utf-8"),
        body,
        hashlib.sha512
    ).hexdigest()

    # Compare signatures safely
    if not hmac.compare_digest(
        signature,
        expected_signature
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid Paystack signature"
        )

    # Convert JSON body into Python dictionary
    event = json.loads(body)

    # We only care about successful payments
    if event.get("event") != "charge.success":
        return {
            "message": "Event received"
        }

    transaction = event.get("data", {})

    reference = transaction.get("reference")
    amount = transaction.get("amount")
    status = transaction.get("status")

    if not reference:
        return {
            "message": "No transaction reference"
        }

    # Find our order
    order = (
        db.query(Order)
        .filter(Order.payment_reference == reference)
        .with_for_update()
        .first()
    )

    if not order:
        return {
            "message": "Order not found"
        }

    # Don't process the same payment twice
    if str(order.payment_status) == "Paid":
        return {
            "message": "Payment already processed"
        }

    # Make sure Paystack says the transaction succeeded
    if status != "success":
        return {
            "message": "Payment was not successful"
        }

    # Make sure the amount matches our order
    expected_amount = order.total_amount * 100

    if amount != expected_amount:
        raise HTTPException(
            status_code=400,
            detail="Payment amount does not match order"
        )

    # Deduct stock
    process_order_stock(order, db)

    # Mark order as paid
    setattr(
        order,
        "payment_status",
        "Paid"
    )

    user = (
    db.query(User)
    .filter(User.id == order.user_id)
    .first()
)

    if user and bool(user.order_notifications):
        notification = Notification(
            user_id=order.user_id,
            title="Payment Confirmed 💳",
            message=f"Payment for order #{order.id} was successful.",
            notification_type="payment"
        )

        db.add(notification)
    create_admin_notification(
        db,
        "Payment Received 💳",
        f"Payment of ₦{order.total_amount:,} received for order #{order.id}.",
        "payment",
        order.id
    )

    db.commit()

    return {
        "message": "Webhook processed successfully"
    }