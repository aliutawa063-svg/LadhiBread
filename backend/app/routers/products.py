from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.product import Product


router = APIRouter(
    prefix="/api/products",
    tags=["Products"]
)


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


@router.get("/")
def get_all_products(
    db: Session = Depends(get_db)
):
    products = (
        db.query(Product)
        .filter(Product.is_available == True)
        .order_by(Product.created_at.desc())
        .all()
    )

    return products

@router.get("/bread-of-the-day")
def get_bread_of_the_day(
    db: Session = Depends(get_db)
):
    products = (
        db.query(Product)
        .filter(Product.is_available == True)
        .order_by(Product.id.asc())
        .all()
    )

    if not products:
        return None

    from datetime import date

    today = date.today()
    index = today.toordinal() % len(products)

    return products[index]

@router.get("/{product_id}")
def get_product(
    product_id: int,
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

    return product