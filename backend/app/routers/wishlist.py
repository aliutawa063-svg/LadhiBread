from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.wishlist import WishlistItem
from app.models.product import Product
from app.models.user import User
from app.auth.dependencies import get_current_user


router = APIRouter(
    prefix="/api/wishlist",
    tags=["Wishlist"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# GET wishlist
@router.get("/")
def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items = (
        db.query(WishlistItem)
        .filter(
            WishlistItem.user_id == current_user.id
        )
        .all()
    )

    wishlist = []

    for item in items:
        product = (
            db.query(Product)
            .filter(Product.id == item.product_id)
            .first()
        )

        if product:
            wishlist.append({
                "id": item.id,
                "product_id": product.id,
                "name": product.name,
                "category": product.category,
                "price": product.price,
                "image": product.image,
                "stock": product.stock,
                "is_available": product.is_available,
            })

    return wishlist


# ADD product to wishlist
@router.post("/{product_id}")
def add_to_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_user),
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

    existing_item = (
        db.query(WishlistItem)
        .filter(
            WishlistItem.user_id == current_user.id,
            WishlistItem.product_id == product_id
        )
        .first()
    )

    if existing_item:
        return {
            "message": "Product already in wishlist"
        }

    wishlist_item = WishlistItem(
        user_id=current_user.id,
        product_id=product_id
    )

    db.add(wishlist_item)
    db.commit()
    db.refresh(wishlist_item)

    return {
        "message": "Product added to wishlist"
    }


# REMOVE product from wishlist
@router.delete("/{product_id}")
def remove_from_wishlist(
    product_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    wishlist_item = (
        db.query(WishlistItem)
        .filter(
            WishlistItem.user_id == current_user.id,
            WishlistItem.product_id == product_id
        )
        .first()
    )

    if not wishlist_item:
        raise HTTPException(
            status_code=404,
            detail="Product is not in your wishlist"
        )

    db.delete(wishlist_item)
    db.commit()

    return {
        "message": "Product removed from wishlist"
    }