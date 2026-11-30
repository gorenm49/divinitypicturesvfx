import time
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User
from ..schemas import UserCreate, UserLogin, OAuthLogin, UserResponse, TokenResponse
from ..auth import verify_password, get_password_hash, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication & OAuth 2.0"])

@router.post("/login", response_model=TokenResponse)
def login(creds: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == creds.email.lower()).first()
    if not user or not verify_password(creds.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please verify your credentials."
        )

    access_token = create_access_token(data={"sub": user.id, "email": user.email, "role": user.role})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )

@router.post("/signup", response_model=TokenResponse)
def signup(data: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == data.email.lower()).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    user_id = f"usr-{int(time.time() * 1000)}"
    avatar = data.avatar or f"https://api.dicebear.com/7.x/initials/svg?seed={data.name}&backgroundColor=5a3e2b"

    new_user = User(
        id=user_id,
        name=data.name.strip(),
        email=data.email.lower().strip(),
        hashed_password=get_password_hash(data.password),
        role=data.role or "Admin",
        avatar=avatar,
        auth_provider="local"
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    access_token = create_access_token(data={"sub": new_user.id, "email": new_user.email, "role": new_user.role})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(new_user)
    )

@router.post("/oauth2", response_model=TokenResponse)
def oauth2_login(payload: OAuthLogin, db: Session = Depends(get_db)):
    provider = payload.provider.lower()
    email = payload.email.lower() if payload.email else f"admin.oauth@{provider}.divinitypictures.com"
    name = payload.name or f"{provider.capitalize()} Verified Admin"
    avatar = payload.avatar or "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80"

    user = db.query(User).filter(User.email == email).first()
    if not user:
        user_id = f"oauth-{provider}-{int(time.time() * 1000)}"
        user = User(
            id=user_id,
            name=name,
            email=email,
            hashed_password=get_password_hash("oauth2_secure_token"),
            role="Super Admin",
            avatar=avatar,
            auth_provider=provider
        )
        db.add(user)
        db.commit()
        db.refresh(user)

    access_token = create_access_token(data={"sub": user.id, "email": user.email, "role": user.role, "provider": provider})
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )

@router.get("/me", response_model=UserResponse)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)

@router.get("/users", response_model=List[UserResponse])
def list_users(db: Session = Depends(get_db)):
    users = db.query(User).all()
    return [UserResponse.model_validate(u) for u in users]
