from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware

import os
from dotenv import load_dotenv

load_dotenv()

from app.database import engine, Base
from app.models.user import User
from app.models.product import Product
from app.routers.auth import router as auth_router
from app.routers.products import router as products_router
from app.models.cart import CartItem
from app.routers.cart import router as cart_router
from app.models.order import Order, OrderItem
from app.routers.orders import router as orders_router
from app.routers.payment import router as payment_router
from app.routers.wishlist import router as wishlist_router
from app.routers.notifications import router as notifications_router

from app.routers import admin

app = FastAPI(title="LadhiBread API")

app.mount(
    "/images",
    StaticFiles(directory="app/static/images"),
    name="images"
)

app.include_router(auth_router)
app.include_router(products_router)
app.include_router(cart_router)
app.include_router(orders_router)
app.include_router(payment_router)
app.include_router(admin.router)
app.include_router(wishlist_router)
app.include_router(notifications_router)

Base.metadata.create_all(bind=engine)


origins = [
    "http://localhost:5173",
    "https://ladhibread.netlify.app",
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url and frontend_url.rstrip("/") not in origins:
    origins.append(frontend_url.rstrip("/"))


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "message": "LadhiBread API is running 🍞"
    }

