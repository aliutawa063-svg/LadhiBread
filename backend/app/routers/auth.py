from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel, EmailStr
from sqlalchemy.orm import Session
from typing import cast
import secrets
import os
import resend
import hashlib

from datetime import datetime, timedelta, timezone

from app.database import SessionLocal
from app.models.user import User
from app.auth.dependencies import get_current_user
from app.auth.password import (hash_password, verify_password)
from app.auth.jwt import create_access_token
from app.models.store_settings import StoreSettings

resend.api_key = os.getenv("RESEND_API_KEY")

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)


def hash_reset_token(token: str):
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()

class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: str


@router.post("/register")
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email).strip().lower()

    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    hashed_password = hash_password(data.password)

    new_user = User(
        name=data.name.strip(),
        email=email,
        phone=data.phone.strip(),
        password=hashed_password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "Account created successfully",
        "user": {
            "id": new_user.id,
            "name": new_user.name,
            "email": new_user.email,
            "phone": new_user.phone
        }
    }



@router.post("/login")
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = data.email.strip().lower()
    password = data.password

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user or not verify_password(
        password,
        cast(str, user.password)
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        cast(int, user.id)
    )

    return {
        "message": "Login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone
        }
    }


@router.put("/profile")
def update_profile(
    name: str = Form(...),
    profile_picture: UploadFile | None = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.name = name.strip()

    if profile_picture:
        allowed_types = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ]

        if profile_picture.content_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail="Only JPG, PNG and WEBP images are allowed"
            )

        extension = (
            (profile_picture.filename or "profile.jpg")
            .split(".")[-1]
            .lower()
        )

        filename = f"profile_{current_user.id}_{secrets.token_hex(8)}.{extension}"

        upload_dir = "app/static/images"
        os.makedirs(upload_dir, exist_ok=True)

        file_path = os.path.join(
            upload_dir,
            filename
        )

        with open(file_path, "wb") as buffer:
            buffer.write(profile_picture.file.read())

        current_user.profile_picture = f"/images/{filename}"
    db.commit()

    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "phone": current_user.phone,
        "address": current_user.address,
        "profile_picture": current_user.profile_picture,
    }

# forgot password

@router.post("/forgot-password")
def forgot_password(
    data: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    email = data.email.strip().lower()

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    # Don't reveal whether an email exists
    if not user:
        return {
            "message": "If an account exists with that email, a password reset link has been sent."
        }

    reset_token = secrets.token_urlsafe(32)

    user.reset_token = hash_reset_token(reset_token)
    user.reset_token_expires = (
        datetime.now(timezone.utc) + timedelta(minutes=30)
    )

    db.commit()

    reset_link = (
        f"{FRONTEND_URL}/reset-password"
        f"?token={reset_token}"
    )

    resend.Emails.send({
        "from": "LadhiBread <onboarding@resend.dev>",
        "to": [user.email],
        "subject": "Reset your LadhiBread password 🍞",
        "html": f"""
        <div style="
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: auto;
            padding: 30px;
        ">
            <h1 style="color: #7a3e24;">
                LadhiBread 🍞
            </h1>

            <h2>Reset your password</h2>

            <p>
                Hi {user.name},
            </p>

            <p>
                We received a request to reset your LadhiBread
                account password.
            </p>

            <p>
                Click the button below to create a new password.
            </p>

            <a
                href="{reset_link}"
                style="
                    display: inline-block;
                    padding: 12px 22px;
                    background: #7a3e24;
                    color: white;
                    text-decoration: none;
                    border-radius: 8px;
                    font-weight: bold;
                "
            >
                Reset Password
            </a>

            <p style="margin-top: 25px;">
                This link will expire in 30 minutes.
            </p>

            <p>
                If you didn't request a password reset,
                you can safely ignore this email.
            </p>

            <p>
                — The LadhiBread Team 🍞
            </p>
        </div>
        """
    })

    return {
        "message": "If an account exists with that email, a password reset link has been sent."
    }

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


@router.post("/reset-password")
def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    user = (
        db.query(User)
            .filter(
            User.reset_token == hash_reset_token(data.token)
        ).first()
    )

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link"
        )

    if (
        not user.reset_token_expires
        or user.reset_token_expires < datetime.now(timezone.utc)
    ):
        user.reset_token = None
        user.reset_token_expires = None
        db.commit()

        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset link"
        )

    if len(data.new_password) < 6:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 6 characters"
        )

    user.password = hash_password(data.new_password)

    # Invalidate the token immediately
    user.reset_token = None
    user.reset_token_expires = None

    db.commit()

    return {
        "message": "Password reset successfully"
    }

# address
@router.put("/profile/address")
def update_address(
    address: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user.address = address.strip()

    db.commit()

    return {
        "message": "Address updated successfully",
        "address": user.address
    }

@router.put("/profile/phone")
def update_phone(
    phone: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user.phone = phone.strip()

    db.commit()

    return {
        "message": "Phone number updated successfully",
        "phone": user.phone
    }

@router.put("/profile/notification-settings")
def update_notification_settings(
    order_notifications: bool,
    promo_notifications: bool,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    user = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user.order_notifications = order_notifications
    user.promo_notifications = promo_notifications

    db.commit()

    return {
        "message": "Notification settings updated successfully",
        "order_notifications": user.order_notifications,
        "promo_notifications": user.promo_notifications
    }

# Admin
class AdminLoginRequest(BaseModel):
    email: str
    password: str

@router.post("/admin-login")
def admin_login(
    login_data: AdminLoginRequest,
    db: Session = Depends(get_db)
):
    email = login_data.email
    password = login_data.password
    
    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    password_correct = verify_password(
        password,
        cast(str, user.password)
    )

    if not password_correct:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not bool(user.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    access_token = create_access_token(
        cast(int, user.id)
    )

    return {
        "message": "Admin login successful",
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "is_admin": user.is_admin
        }
    }



@router.get("/admin-profile")
def get_admin_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    admin = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not admin:
        raise HTTPException(
            status_code=404,
            detail="Admin not found"
        )

    if not bool(admin.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return {
        "id": admin.id,
        "name": admin.name,
        "email": admin.email,
        "phone": admin.phone,
    }

class AdminProfileUpdate(BaseModel):
    name: str
    email: str
    phone: str


@router.put("/admin-profile")
def update_admin_profile(
    profile: AdminProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    admin = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not admin:
        raise HTTPException(
            status_code=404,
            detail="Admin not found"
        )

    if not bool(admin.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    existing_email = (
        db.query(User)
        .filter(
            User.email == profile.email,
            User.id != admin.id
        )
        .first()
    )

    if existing_email:
        raise HTTPException(
            status_code=400,
            detail="Email already in use"
        )

    admin.name = profile.name.strip()
    admin.email = profile.email.strip()
    admin.phone = profile.phone.strip()

    db.commit()
    db.refresh(admin)

    return {
        "message": "Admin profile updated successfully",
        "user": {
            "id": admin.id,
            "name": admin.name,
            "email": admin.email,
            "phone": admin.phone,
        }
    }

# settings store
@router.get("/store-settings")
def get_store_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not bool(current_user.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    settings = db.query(StoreSettings).first()

    if not settings:
        settings = StoreSettings(
            store_name="LadhiBread",
            phone="",
            address="",
            description="",
            delivery_fee=500
        )

        db.add(settings)
        db.commit()
        db.refresh(settings)

    return {
        "store_name": settings.store_name,
        "phone": settings.phone,
        "address": settings.address,
        "description": settings.description,
        "delivery_fee": settings.delivery_fee
    }


class StoreSettingsUpdate(BaseModel):
    store_name: str
    phone: str
    address: str
    description: str
    delivery_fee: int


@router.put("/store-settings")
def update_store_settings(
    data: StoreSettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not bool(current_user.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    settings = db.query(StoreSettings).first()

    if not settings:
        settings = StoreSettings()
        db.add(settings)

    settings.store_name = data.store_name.strip()
    settings.phone = data.phone.strip()
    settings.address = data.address.strip()
    settings.description = data.description.strip()
    settings.delivery_fee = data.delivery_fee

    db.commit()
    db.refresh(settings)

    return {
        "message": "Store information updated successfully",
        "store": {
            "store_name": settings.store_name,
            "phone": settings.phone,
            "address": settings.address,
            "description": settings.description,
            "delivery_fee": settings.delivery_fee
        }
    }

# settings notificatons
@router.get("/admin-notification-settings")
def get_admin_notification_settings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not bool(current_user.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    admin = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not admin:
        raise HTTPException(
            status_code=404,
            detail="Admin not found"
        )

    return {
        "newOrders": admin.admin_new_order_notifications,
        "lowStock": admin.admin_low_stock_notifications,
        "payments": admin.admin_payment_notifications,
    }


class AdminNotificationSettings(BaseModel):
    newOrders: bool
    lowStock: bool
    payments: bool


@router.put("/admin-notification-settings")
def update_admin_notification_settings(
    settings: AdminNotificationSettings,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not bool(current_user.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    admin = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )
    
    if not admin:
        raise HTTPException(
            status_code=404,
            detail="Admin not found"
        )

    admin.admin_new_order_notifications = settings.newOrders
    admin.admin_low_stock_notifications = settings.lowStock
    admin.admin_payment_notifications = settings.payments

    db.commit()

    return {
        "message": "Admin notification settings updated successfully",
        "newOrders": admin.admin_new_order_notifications,
        "lowStock": admin.admin_low_stock_notifications,
        "payments": admin.admin_payment_notifications,
    }

# settings security
class AdminPasswordChange(BaseModel):
    current_password: str
    new_password: str


@router.put("/admin-password")
def change_admin_password(
    password_data: AdminPasswordChange,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not bool(current_user.is_admin):
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    admin = (
        db.query(User)
        .filter(User.id == current_user.id)
        .first()
    )

    if not admin:
        raise HTTPException(
            status_code=404,
            detail="Admin not found"
        )

    # Verify current password
    if not verify_password(
        password_data.current_password,
        cast(str, admin.password)
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    # Basic password validation
    if len(password_data.new_password) < 6:
        raise HTTPException(
            status_code=400,
            detail="New password must be at least 6 characters"
        )

    # Hash and save new password
    admin.password = hash_password(
        password_data.new_password
    )

    db.commit()

    return {
        "message": "Password changed successfully"
    }