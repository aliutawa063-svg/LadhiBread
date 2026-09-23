from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.cart import CartItem
from app.models.product import Product
from app.models.order import Order, OrderItem
from app.models.user import User
from app.auth.dependencies import get_current_user
from app.models.notification import Notification
from app.routers.admin import create_admin_notification
from app.models.store_settings import StoreSettings


router = APIRouter(
    prefix="/api/orders",
    tags=["Orders"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.post("/")
def create_order(
    delivery_method: str,
    delivery_address: str | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    cart_items = (
        db.query(CartItem)
        .filter(
            CartItem.user_id == current_user.id
        )
        .all()
    )

    if not cart_items:
        raise HTTPException(
            status_code=400,
            detail="Your cart is empty"
        )

    total_amount = 0

    order_items_data = []

    for cart_item in cart_items:

        product = (
            db.query(Product)
            .filter(
                Product.id == cart_item.product_id
            )
            .first()
        )

        if not product:
            raise HTTPException(
                status_code=404,
                detail="Product not found"
            )

        if not bool(product.is_available):
            raise HTTPException(
                status_code=400,
                detail=f"{product.name} is currently unavailable"
            )
        if product.stock < cart_item.quantity:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Only {product.stock} {product.name} "
                    f"available in stock"
                )
            )

        subtotal = (
            product.price * cart_item.quantity
        )

        total_amount += subtotal

        order_items_data.append({
            "product_id": product.id,
            "product_name": product.name,
            "price": product.price,
            "quantity": cart_item.quantity,
            "subtotal": subtotal
        })

    if delivery_method == "delivery":
        settings = db.query(StoreSettings).first()

        delivery_fee = settings.delivery_fee if settings else 500

        total_amount += delivery_fee

    new_order = Order(
        user_id=current_user.id,
        total_amount=total_amount,
        delivery_method=delivery_method,
        delivery_address=delivery_address,
        status="Pending",
        payment_status="Unpaid"
    )

    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    if bool(current_user.order_notifications):
        notification = Notification(
            user_id=current_user.id,
            title="Order Received 📦",
            message=f"Your order #{new_order.id} has been received successfully.",
            notification_type="order"
        )

        db.add(notification)
    create_admin_notification(
        db,
        "New Order 🛒",
        f"{current_user.name} placed order #{new_order.id} worth ₦{new_order.total_amount:,}.",
        "new_order",
        new_order.id
    )

    for item in order_items_data:

        order_item = OrderItem(
            order_id=new_order.id,
            product_id=item["product_id"],
            product_name=item["product_name"],
            price=item["price"],
            quantity=item["quantity"],
            subtotal=item["subtotal"]
        )

        db.add(order_item)

    for cart_item in cart_items:
        db.delete(cart_item)

    db.commit()

    return {
        "message": "Order created successfully",
        "order": {
            "id": new_order.id,
            "user_id": new_order.user_id,
            "total_amount": new_order.total_amount,
            "delivery_method": new_order.delivery_method,
            "delivery_address": new_order.delivery_address,
            "status": new_order.status,
            "payment_status": new_order.payment_status,
            "created_at": new_order.created_at
        }
    }


@router.get("/")
def get_user_orders(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    orders = (
        db.query(Order)
        .filter(
            Order.user_id == current_user.id
        )
        .order_by(Order.created_at.desc())
        .all()
    )

    result = []

    for order in orders:

        items = (
            db.query(OrderItem)
            .filter(
                OrderItem.order_id == order.id
            )
            .all()
        )

        result.append({
            "id": order.id,
            "total_amount": order.total_amount,
            "delivery_method": order.delivery_method,
            "delivery_address": order.delivery_address,
            "status": order.status,
            "payment_status": order.payment_status,
            "created_at": order.created_at,
            "items": [
                {
                    "id": item.id,
                    "product_id": item.product_id,
                    "product_name": item.product_name,
                    "price": item.price,
                    "quantity": item.quantity,
                    "subtotal": item.subtotal
                }
                for item in items
            ]
        })

    return result


@router.get("/{order_id}")
def get_order(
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

    items = (
        db.query(OrderItem)
        .filter(
            OrderItem.order_id == order.id
        )
        .all()
    )

    return {
        "id": order.id,
        "total_amount": order.total_amount,
        "delivery_method": order.delivery_method,
        "delivery_address": order.delivery_address,
        "status": order.status,
        "payment_status": order.payment_status,
        "created_at": order.created_at,
        "items": [
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": item.product_name,
                "price": item.price,
                "quantity": item.quantity,
                "subtotal": item.subtotal
            }
            for item in items
        ]
    }