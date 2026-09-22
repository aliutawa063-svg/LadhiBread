from app.database import SessionLocal
from app.models.product import Product


products = [
    Product(
        name="Ladhi Special Bread",
        category="Bread",
        description="Our signature soft and delicious LadhiBread loaf.",
        price=1500,
        image="./images/ladhi-special.jpg",
        is_available=True
    ),

    Product(
        name="Family Bread",
        category="Bread",
        description="A bigger loaf made for the whole family.",
        price=2000,
        image="/images/family-bread.jpg",
        is_available=True
    ),

    Product(
        name="Small Chubby Bread",
        category="Bread",
        description="Soft, fresh and perfect for a quick snack.",
        price=1000,
        image="/images/small-bread.jpg",
        is_available=True
    ),

    Product(
        name="Milk Bread",
        category="Special",
        description="Extra soft bread with a rich milky taste.",
        price=1800,
        image="/images/milk-bread.jpg",
        is_available=True
    ),

    Product(
        name="Wheat Bread",
        category="Healthy",
        description="A wholesome loaf made with wheat flour.",
        price=2000,
        image="/images/wheat-bread.jpg",
        is_available=True
    ),

    Product(
        name="Premium Bread",
        category="Special",
        description="Our premium soft loaf, freshly baked for you.",
        price=2500,
        image="/images/premium-bread.jpg",
        is_available=True
    ),
]


db = SessionLocal()

try:
    db.add_all(products)
    db.commit()

    print("🍞 Products added successfully!")

finally:
    db.close()