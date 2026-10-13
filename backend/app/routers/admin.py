from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.database import SessionLocal
from datetime import datetime, timedelta, timezone
from pydantic import BaseModel
from fastapi import UploadFile, File
import os
import uuid
import shutil

from app.auth.dependencies import get_current_admin

from app.models.user import User
from app.models.order import Order, OrderItem
from app.models.product import Product
from app.models.notification import Notification

router = APIRouter(
    prefix="/api/admin",
    tags=["Admin"]
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def create_admin_notification(
    db,
    title,
    message,
    notification_type,
    reference_id=None
):
    admins = (
        db.query(User)
        .filter(User.is_admin == True)
        .all()
    )

    for admin in admins:

        if notification_type == "new_order":
            if not bool(admin.admin_new_order_notifications):
                continue

        elif notification_type == "low_stock":
            if not bool(admin.admin_low_stock_notifications):
                continue

        elif notification_type == "payment":
            if not bool(admin.admin_payment_notifications):
                continue

        notification = Notification(
            admin_id=admin.id,
            title=title,
            message=message,
            notification_type=notification_type,
            reference_id=reference_id
        )

        db.add(notification)

@router.get("/test")
def admin_test(
    current_admin: User = Depends(get_current_admin)
):
    return {
        "message": "Admin access granted",
        "admin": {
            "id": current_admin.id,
            "name": current_admin.name,
            "email": current_admin.email
        }
    }


@router.get("/dashboard")
def admin_dashboard(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    total_orders = db.query(Order).count()

    total_customers = (
        db.query(User)
        .filter(User.is_admin == False)
        .count()
    )

    total_products = db.query(Product).count()

    pending_orders = (
        db.query(Order)
        .filter(Order.status == "Pending")
        .count()
    )

    total_revenue = (
        db.query(func.sum(Order.total_amount))
        .filter(Order.payment_status == "Paid")
        .scalar()
    )

    return {
        "total_orders": total_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "pending_orders": pending_orders,
        "total_revenue": total_revenue or 0
    }

@router.get("/recent-orders")
def recent_orders(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    orders = (
        db.query(Order)
        .order_by(Order.id.desc())
        .limit(4)
        .all()
    )

    return [
        {
            "id": order.id,
            "status": order.status,
            "total_amount": order.total_amount,
            "created_at": order.created_at
        }
        for order in orders
    ]


@router.get("/orders/{order_id}")
def get_admin_order(
    order_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    customer = (
        db.query(User)
        .filter(User.id == order.user_id)
        .first()
    )

    items = (
        db.query(OrderItem)
        .filter(OrderItem.order_id == order.id)
        .all()
    )

    return {
        "id": order.id,

        "customer": {
            "id": customer.id if customer else None,
            "name": customer.name if customer else "Unknown",
            "email": customer.email if customer else "",
            "phone": customer.phone if customer else ""
        },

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
        ],

        "subtotal": sum(item.subtotal for item in items),

        "total_amount": order.total_amount,

        "delivery_method": order.delivery_method,
        "delivery_address": order.delivery_address,

        "status": order.status,
        "payment_status": order.payment_status,
        "payment_reference": order.payment_reference,

        "created_at": order.created_at
    }

# Update Status
class OrderStatusUpdate(BaseModel):
    status: str

@router.patch("/orders/{order_id}/status")
def update_admin_order_status(
    order_id: int,
    status_data: OrderStatusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found"
        )

    if order.status in ["Delivered", "Cancelled"]:
        raise HTTPException(
            status_code=400,
            detail=f"Order is already {order.status} and cannot be changed"
        )

    allowed_statuses = [
        "Pending",
        "Preparing",
        "Out for Delivery",
        "Delivered",
        "Cancelled"
    ]


    if status_data.status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid order status"
        )

    order.status = status_data.status

    user = (
        db.query(User)
        .filter(User.id == order.user_id)
        .first()
    )

    if user and bool(user.order_notifications):
        notification = Notification(
            user_id=order.user_id,
            title="Order Status Updated 🚚",
            message=f"Your order #{order.id} is now {order.status}.",
            notification_type="order_status"
        )
        db.add(notification)

    db.commit()
    db.refresh(order)

    return {
        "message": "Order status updated successfully",
        "order_id": order.id,
        "status": order.status
    }

@router.get("/orders")
def get_admin_orders(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    orders = (
        db.query(Order)
        .order_by(Order.id.desc())
        .all()
    )

    result = []

    for order in orders:
        customer = (
            db.query(User)
            .filter(User.id == order.user_id)
            .first()
        )

        items = (
            db.query(OrderItem)
            .filter(OrderItem.order_id == order.id)
            .all()
        )

        result.append({
            "id": order.id,

            "customer": {
                "id": customer.id if customer else None,
                "name": customer.name if customer else "Unknown",
                "email": customer.email if customer else "",
                "phone": customer.phone if customer else ""
            },

            "items": [
                {
                    "product_name": item.product_name,
                    "quantity": item.quantity,
                    "price": item.price,
                    "subtotal": item.subtotal
                }
                for item in items
            ],

            "total_amount": order.total_amount,
            "payment_status": order.payment_status,
            "status": order.status,
            "created_at": order.created_at
        })

    return result

@router.get("/sales-overview")
def sales_overview(
    period: str = "week",
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    now = datetime.now(timezone.utc)

    if period == "month":
        days = 30
    elif period == "year":
        days = 365
    else:
        days = 7

    start = now - timedelta(days=days - 1)

    orders = (
        db.query(Order)
        .filter(
            Order.payment_status == "Paid",
            Order.created_at >= start
        )
        .all()
    )

    sales = {}

    if period == "year":
        for i in range(12):
            month = (now - timedelta(days=30 * (11 - i))).strftime("%b")
            sales[month] = 0

        for order in orders:
            month = order.created_at.strftime("%b")
            if month in sales:
                sales[month] += float(order.total_amount)

    else:
        for i in range(days):
            day = (start + timedelta(days=i)).strftime("%a")
            sales[day] = 0

        for order in orders:
            day = order.created_at.strftime("%a")
            if day in sales:
                sales[day] += float(order.total_amount)

    return [
        {
            "date": date,
            "revenue": revenue
        }
        for date, revenue in sales.items()
    ]

# Admin Customer
@router.get("/customers")
def get_admin_customers(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    customers = (
        db.query(User)
        .filter(User.is_admin == False)
        .order_by(User.id.desc())
        .all()
    )

    result = []

    for customer in customers:
        orders = (
            db.query(Order)
            .filter(Order.user_id == customer.id)
            .all()
        )

        total_spent = sum(
            order.total_amount
            for order in orders
            if order.payment_status == "Paid"
        )

        result.append({
            "id": customer.id,
            "name": customer.name,
            "email": customer.email,
            "phone": customer.phone,
            "orders": len(orders),
            "total_spent": total_spent,
            "joined": customer.created_at,
            "status": "Active" if customer.is_active else "Inactive"
        })

    return result

@router.get("/customers/{customer_id}")
def get_admin_customer(
    customer_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    customer = (
        db.query(User)
        .filter(
            User.id == customer_id,
            User.is_admin == False
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    orders = (
        db.query(Order)
        .filter(Order.user_id == customer.id)
        .order_by(Order.id.desc())
        .all()
    )

    total_spent = 0

    order_results = []

    for order in orders:
        if order.payment_status == "Paid":
            total_spent += order.total_amount

        items = (
            db.query(OrderItem)
            .filter(OrderItem.order_id == order.id)
            .all()
        )

        order_results.append({
            "id": order.id,
            "date": order.created_at,
            "total": order.total_amount,
            "status": order.status,
            "payment_status": order.payment_status,
            "items": [
                {
                    "product_name": item.product_name,
                    "quantity": item.quantity
                }
                for item in items
            ]
        })

    return {
        "id": customer.id,
        "name": customer.name,
        "email": customer.email,
        "phone": customer.phone,
        "address": customer.address,
        "joined": customer.created_at,
        "status": "Active" if customer.is_active else "Inactive",
        "total_orders": len(orders),
        "total_spent": total_spent,
        "orders": order_results
    }

class CustomerStatusUpdate(BaseModel):
    is_active: bool

@router.patch("/customers/{customer_id}/status")
def update_customer_status(
    customer_id: int,
    status_data: CustomerStatusUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    customer = (
        db.query(User)
        .filter(
            User.id == customer_id,
            User.is_admin == False
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    customer.is_active = status_data.is_active

    db.commit()
    db.refresh(customer)

    return {
        "message": "Customer status updated successfully",
        "customer_id": customer.id,
        "is_active": customer.is_active
    }

class CustomerAddressUpdate(BaseModel):
    address: str
@router.patch("/customers/{customer_id}/address")
def update_customer_address(
    customer_id: int,
    address_data: CustomerAddressUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    customer = (
        db.query(User)
        .filter(
            User.id == customer_id,
            User.is_admin == False
        )
        .first()
    )

    if not customer:
        raise HTTPException(
            status_code=404,
            detail="Customer not found"
        )

    customer.address = address_data.address.strip()

    db.commit()
    db.refresh(customer)

    return {
        "message": "Customer address updated successfully",
        "customer_id": customer.id,
        "address": customer.address
    }    


# Admin Products
class ProductCreate(BaseModel):
    name: str
    category: str
    description: str | None = None
    price: int
    stock: int

class ProductUpdate(BaseModel):
    name: str
    category: str
    description: str | None = None
    price: int
    stock: int

@router.get("/products")
def get_admin_products(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    products = (
        db.query(Product)
        .order_by(Product.id.desc())
        .all()
    )

    return [
        {
            "id": product.id,
            "name": product.name,
            "category": product.category,
            "description": product.description,
            "price": product.price,
            "stock": product.stock,
            "image": product.image,
            "is_available": product.is_available,
            "created_at": product.created_at
        }
        for product in products
    ]

@router.post("/products")
def create_admin_product(
    product_data: ProductCreate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    product = Product(
        name=product_data.name,
        category=product_data.category,
        description=product_data.description,
        price=product_data.price,
        stock=product_data.stock,
        is_available=product_data.stock > 0
    )

    db.add(product)
    db.commit()
    db.refresh(product)

    return {
        "message": "Product created successfully",
        "product": {
            "id": product.id,
            "name": product.name,
            "category": product.category,
            "description": product.description,
            "price": product.price,
            "stock": product.stock,
            "image": product.image,
            "is_available": product.is_available
        }
    }

@router.post("/products/{product_id}/image")
def upload_product_image(
    product_id: int,
    image: UploadFile = File(...),
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if image.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    extension = (
        (image.filename or "image.jpg")
        .split(".")[-1]
        .lower()
    )

    filename = f"{uuid.uuid4()}.{extension}"

    upload_dir = "app/static/images"
    os.makedirs(upload_dir, exist_ok=True)

    file_path = os.path.join(
        upload_dir,
        filename
    )

    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(
            image.file,
            buffer
        )

    product.image = f"/images/{filename}"

    db.commit()
    db.refresh(product)

    return {
        "message": "Product image uploaded successfully",
        "image": product.image
    }

@router.put("/products/{product_id}")
def update_admin_product(
    product_id: int,
    product_data: ProductUpdate,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product.name = product_data.name
    product.category = product_data.category
    product.description = product_data.description
    product.price = product_data.price
    product.stock = product_data.stock
    product.is_available = product.stock > 0

    db.commit()
    db.refresh(product)

    return {
        "message": "Product updated successfully",
        "product": {
            "id": product.id,
            "name": product.name,
            "category": product.category,
            "description": product.description,
            "price": product.price,
            "stock": product.stock,
            "image": product.image,
            "is_available": product.is_available
        }
    }

@router.get("/products/{product_id}")
def get_admin_product(
    product_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    return {
        "id": product.id,
        "name": product.name,
        "category": product.category,
        "description": product.description,
        "price": product.price,
        "stock": product.stock,
        "image": product.image,
        "is_available": product.is_available,
        "created_at": product.created_at
    }


# Delete admin product
@router.delete("/products/{product_id}")
def delete_admin_product(
    product_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    try:
        db.delete(product)
        db.commit()

        return {
            "message": "Product deleted successfully"
        }

    except IntegrityError as error:
        db.rollback()

        # Only use the fallback for foreign-key violations
        if getattr(error.orig, "pgcode", None) != "23503":
            raise HTTPException(
                status_code=500,
                detail="Could not delete product due to a database error."
            )

        product = (
            db.query(Product)
            .filter(Product.id == product_id)
            .first()
        )

        if not product:
            raise HTTPException(
                status_code=404,
                detail="Product not found"
            )

        product.stock = 0
        product.is_available = False
        db.commit()

        return {
            "message": (
                "Product marked unavailable because it is "
                "referenced by existing records."
            ),
            "product_id": product.id,
            "is_available": product.is_available
        }
    
# promotion notification
@router.get("/notifications/promotion/recipients")
def get_promotion_recipient_count(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    count = (
        db.query(User)
        .filter(
            User.is_admin == False,
            User.is_active == True,
            User.promo_notifications == True
        )
        .count()
    )

    return {
        "recipients": count
    }

@router.post("/notifications/promotion")
def send_promotion_notification(
    title: str,
    message: str,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    users = (
        db.query(User)
        .filter(
            User.is_admin == False,
            User.is_active == True,
            User.promo_notifications == True
        )
        .all()
    )

    for user in users:
        notification = Notification(
            user_id=user.id,
            title=title,
            message=message,
            notification_type="promotion"
        )

        db.add(notification)

    db.commit()

    return {
        "message": "Promotion notification sent successfully",
        "recipients": len(users)
    }

# Admin Payments
@router.get("/payments")
def get_admin_payments(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    orders = (
        db.query(Order)
        .order_by(Order.created_at.desc())
        .all()
    )

    payments = []

    for order in orders:
        customer = (
            db.query(User)
            .filter(User.id == order.user_id)
            .first()
        )

        payment_status = str(order.payment_status)

        if payment_status == "Paid":
            status = "Successful"
        elif payment_status == "Unpaid":
            status = "Pending"
        else:
            status = payment_status

        payments.append({
            "id": order.payment_reference or f"PAY-{order.id}",
            "order": f"LB-{str(order.id).zfill(6)}",
            "customer": customer.name if customer else "Unknown",
            "amount": order.total_amount,
            "method": "Paystack",
            "status": status,
            "date": order.created_at
        })

    return payments

@router.get("/payments/{payment_id}")
def get_admin_payment(
    payment_id: str,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    order = (
        db.query(Order)
        .filter(Order.payment_reference == payment_id)
        .first()
    )

    if not order and payment_id.startswith("PAY-"):
        try:
            order_id = int(payment_id.replace("PAY-", ""))

            order = (
                db.query(Order)
                .filter(Order.id == order_id)
                .first()
            )
        except ValueError:
            order = None

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Payment not found"
        )

    customer = (
        db.query(User)
        .filter(User.id == order.user_id)
        .first()
    )

    items = (
        db.query(OrderItem)
        .filter(OrderItem.order_id == order.id)
        .all()
    )

    payment_status = str(order.payment_status)

    if payment_status == "Paid":
        status = "Successful"
    elif payment_status == "Unpaid":
        status = "Pending"
    else:
        status = payment_status

    return {
        "id": order.payment_reference or f"PAY-{order.id}",
        "order": f"LB-{str(order.id).zfill(6)}",
        "order_id": order.id,
        "customer": customer.name if customer else "Unknown",
        "email": customer.email if customer else "",
        "phone": customer.phone if customer else "",
        "amount": order.total_amount,
        "method": "Paystack",
        "status": status,
        "reference": order.payment_reference,
        "date": order.created_at,
        "items": [
            {
                "product_name": item.product_name,
                "quantity": item.quantity,
                "price": item.price,
                "subtotal": item.subtotal
            }
            for item in items
        ]
    }

# Admin Reports
@router.get("/reports")
def get_admin_reports(
    period: str = "7days",
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    from datetime import datetime, timedelta, timezone

    now = datetime.now(timezone.utc)

    period_days = {
        "7days": 7,
        "30days": 30,
        "3months": 90,
        "year": 365
    }

    days = period_days.get(period, 7)

    if period == "year":
        start_date = datetime(
            now.year,
            1,
            1,
            tzinfo=timezone.utc
        )
    else:
        start_date = now - timedelta(days=days - 1)

    orders = (
        db.query(Order)
        .order_by(Order.created_at.asc())
        .all()
    )

    successful_orders = [
        order
        for order in orders
        if str(order.payment_status) == "Paid"
    ]

    # Only orders inside selected period
    period_orders = [
        order
        for order in successful_orders
        if order.created_at and order.created_at.date() >= start_date.date()
    ]

    total_revenue = sum(
        float(order.total_amount or 0)
        for order in period_orders
    )

    total_orders = len(period_orders)

    order_items = (
        db.query(OrderItem)
        .join(Order, Order.id == OrderItem.order_id)
        .filter(Order.payment_status == "Paid")
        .all()
    )

    period_order_ids = {
        order.id for order in period_orders
    }

    period_items = [
        item
        for item in order_items
        if item.order_id in period_order_ids
    ]

    products_sold = sum(
        int(item.quantity or 0)
        for item in period_items
    )

    average_order = (
        total_revenue / total_orders
        if total_orders > 0
        else 0
    )

    # Top products
    product_data = {}

    for item in period_items:
        name = item.product_name

        if name not in product_data:
            product_data[name] = {
                "name": name,
                "sold": 0,
                "revenue": 0
            }

        product_data[name]["sold"] += int(
            item.quantity or 0
        )

        product_data[name]["revenue"] += float(
            item.subtotal or 0
        )

    top_products = sorted(
        product_data.values(),
        key=lambda product: product["sold"],
        reverse=True
    )[:4]

    # Order status breakdown
    status_counts = {}

    for order in period_orders:
        status = str(order.status)

        status_counts[status] = (
            status_counts.get(status, 0) + 1
        )

    # Sales chart
    sales = []

# 7 DAYS
    if period == "7days":

        for i in range(6, -1, -1):
            day = now - timedelta(days=i)

            day_total = sum(
                float(order.total_amount or 0)
                for order in period_orders
                if order.created_at
                and order.created_at.date() == day.date()
            )

            sales.append({
                "label": day.strftime("%a"),
                "revenue": day_total
            })


# 30 DAYS
    elif period == "30days":

        for i in range(29, -1, -1):
            day = now - timedelta(days=i)

            day_total = sum(
                float(order.total_amount or 0)
                for order in period_orders
                if order.created_at
                and order.created_at.date() == day.date()
            )

            sales.append({
                "label": day.strftime("%d %b"),
                "revenue": day_total
            })


    # 3 MONTHS
    elif period == "3months":

        for i in range(2, -1, -1):
            month_date = now - timedelta(days=i * 30)

            year = month_date.year
            month = month_date.month

            month_total = sum(
                float(order.total_amount or 0)
                for order in period_orders
                if order.created_at
                and order.created_at.year == year
                and order.created_at.month == month
            )

            sales.append({
                "label": month_date.strftime("%b"),
                "revenue": month_total
            })


    # THIS YEAR
    elif period == "year":

        for month in range(1, 13):

            month_total = sum(
                float(order.total_amount or 0)
                for order in period_orders
                if order.created_at
                and order.created_at.year == now.year
                and order.created_at.month == month
            )

            sales.append({
                "label": datetime(
                    now.year,
                    month,
                    1
                ).strftime("%b"),
                "revenue": month_total
            })

    return {
        "period": period,
        "total_revenue": total_revenue,
        "total_orders": total_orders,
        "products_sold": products_sold,
        "average_order": average_order,
        "top_products": top_products,
        "order_status": status_counts,
        "sales": sales
    }

# admin notifications
@router.get("/notifications")
def get_admin_notifications(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    notifications = (
        db.query(Notification)
        .filter(
            Notification.admin_id == current_admin.id
        )
        .order_by(
            Notification.created_at.desc()
        )
        .all()
    )

    return [
        {
            "id": notification.id,
            "title": notification.title,
            "message": notification.message,
            "notification_type": notification.notification_type,
            "reference_id": notification.reference_id,
            "is_read": notification.is_read,
            "created_at": notification.created_at
        }
        for notification in notifications
    ]

@router.put("/notifications/{notification_id}/read")
def mark_admin_notification_read(
    notification_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.admin_id == current_admin.id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    notification.is_read = True

    db.commit()

    return {
        "message": "Notification marked as read"
    }

# delete notification
@router.delete("/notifications/{notification_id}")
def delete_admin_notification(
    notification_id: int,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.admin_id == current_admin.id
        )
        .first()
    )

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found"
        )

    db.delete(notification)
    db.commit()

    return {
        "message": "Notification deleted successfully"
    }