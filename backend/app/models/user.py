from datetime import datetime

from sqlalchemy import String, DateTime, Boolean
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.sql import func

from app.database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String,
        nullable=False
    )

    profile_picture: Mapped[str | None] = mapped_column(
        String,
        nullable=True
    )

    email: Mapped[str] = mapped_column(
        String,
        unique=True,
        index=True,
        nullable=False
    )

    phone: Mapped[str] = mapped_column(
        String,
        nullable=False
    )

    password: Mapped[str] = mapped_column(
        String,
        nullable=False
    )

    is_admin: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    order_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    promo_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    address: Mapped[str | None] = mapped_column(
        String,
        nullable=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    admin_new_order_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    admin_low_stock_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    admin_payment_notifications: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    # Password reset
    reset_token: Mapped[str | None] = mapped_column(
        String,
        nullable=True,
        unique=True
    )

    reset_token_expires: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )