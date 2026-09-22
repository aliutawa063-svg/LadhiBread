from datetime import datetime

from sqlalchemy import ForeignKey, String, DateTime
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.database import Base


class Order(Base):

    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        nullable=False
    )

    total_amount: Mapped[int] = mapped_column(
        nullable=False
    )

    delivery_method: Mapped[str] = mapped_column(
        String,
        nullable=False
    )

    delivery_address: Mapped[str | None] = mapped_column(
        String,
        nullable=True
    )

    status: Mapped[str] = mapped_column(
        String,
        nullable=False,
        default="Pending"
    )

    payment_status: Mapped[str] = mapped_column(
        String,
        nullable=False,
        default="Unpaid"
    )

    payment_reference: Mapped[str | None] = mapped_column(
        String,
        unique=True,
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )


class OrderItem(Base):

    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    order_id: Mapped[int] = mapped_column(
        ForeignKey("orders.id"),
        nullable=False
    )

    product_id: Mapped[int] = mapped_column(
        ForeignKey("products.id"),
        nullable=False
    )

    product_name: Mapped[str] = mapped_column(
        String,
        nullable=False
    )

    price: Mapped[int] = mapped_column(
        nullable=False
    )

    quantity: Mapped[int] = mapped_column(
        nullable=False
    )

    subtotal: Mapped[int] = mapped_column(
        nullable=False
    )