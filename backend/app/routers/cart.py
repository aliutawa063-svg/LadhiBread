from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.cart import CartItem
from app.models.product import Product
from app.models.user import User
from app.auth.dependencies import get_current_user


router = APIRouter(
    prefix="/api/cart",
    tags=["Cart"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.get("/")
def get_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    items = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id)
        .all()
    )

    cart = []

    for item in items:

        product = (
            db.query(Product)
            .filter(Product.id == item.product_id)
            .first()
        )

        if product:
            cart.append({
                "id": item.id,
                "product_id": product.id,
                "name": product.name,
                "price": product.price,
                "image": product.image,
                "category": product.category,
                "quantity": item.quantity,
                "stock": product.stock,
                "is_available": product.is_available,
                "subtotal": product.price * item.quantity
            })

    return cart


@router.post("/")
def add_to_cart(
    product_id: int,
    quantity: int = 1,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if quantity < 1:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be at least 1"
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
    if not product.is_available or product.stock <= 0:
        raise HTTPException(
            status_code=400,
            detail=f"{product.name} is currently out of stock"
        )

    existing_item = (
        db.query(CartItem)
        .filter(
            CartItem.user_id == current_user.id,
            CartItem.product_id == product_id
        )
        .first()
    )

    if existing_item:

        new_quantity = (
            existing_item.quantity + quantity
        )

        if new_quantity > product.stock:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Only {product.stock} {product.name} "
                    f"available in stock"
                )
            )

        existing_item.quantity = new_quantity

    else:
        if quantity > product.stock:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Only {product.stock} {product.name} "
                    f"available in stock"
                )
            )

        new_item = CartItem(
            user_id=current_user.id,
            product_id=product_id,
            quantity=quantity
        )

        db.add(new_item)

    db.commit()

    return {
        "message": "Product added to cart"
    }


@router.patch("/{item_id}")
def update_cart_quantity(
    item_id: int,
    quantity: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    item = (
        db.query(CartItem)
        .filter(
            CartItem.id == item_id,
            CartItem.user_id == current_user.id
        )
        .first()
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Cart item not found"
        )

    if quantity < 1:
        db.delete(item)
        db.commit()

        return {
            "message": "Cart item removed"
        }

    product = (
        db.query(Product)
        .filter(Product.id == item.product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    if not product.is_available or product.stock <= 0:
        raise HTTPException(
            status_code=400,
            detail=f"{product.name} is currently out of stock"
        )

    if quantity > product.stock:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Only {product.stock} {product.name} "
                f"available in stock"
            )
        )

    item.quantity = quantity

    db.commit()

    return {
        "message": "Cart updated"
    }


@router.delete("/{item_id}")
def remove_from_cart(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    item = (
        db.query(CartItem)
        .filter(
            CartItem.id == item_id,
            CartItem.user_id == current_user.id
        )
        .first()
    )

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Cart item not found"
        )

    db.delete(item)
    db.commit()

    return {
        "message": "Product removed from cart"
    }


@router.delete("/")
def clear_cart(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    items = (
        db.query(CartItem)
        .filter(CartItem.user_id == current_user.id)
        .all()
    )

    for item in items:
        db.delete(item)

    db.commit()

    return {
        "message": "Cart cleared"
    }