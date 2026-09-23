from sqlalchemy import String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class StoreSettings(Base):
    __tablename__ = "store_settings"

    id: Mapped[int] = mapped_column(
        primary_key=True,
        index=True
    )

    store_name: Mapped[str] = mapped_column(
        String,
        nullable=False,
        default="LadhiBread"
    )

    phone: Mapped[str | None] = mapped_column(
        String,
        nullable=True
    )

    address: Mapped[str | None] = mapped_column(
        String,
        nullable=True
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    delivery_fee: Mapped[int] = mapped_column(
        nullable=False,
        default=500
    )