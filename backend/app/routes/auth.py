from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import Any
from app.core.database import get_db
from app.core.security import verify_password, create_access_token, create_refresh_token, decode_token
from app.repositories.user import UserRepository
from app.schemas.user import UserCreate, UserOut, UserUpdate
from app.schemas.auth import Token, LoginRequest, RefreshTokenRequest
from app.routes.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/register", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)) -> Any:
    """Register a new user account."""
    existing_user = UserRepository.get_by_email(db, email=user_in.email)
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="The user with this email already exists in the system",
        )
    # The first user registered can be automatically assigned the Admin role,
    # and subsequent users are standard users. This makes setting up easy!
    users = UserRepository.get_all(db, skip=0, limit=1)
    role = "admin" if not users else "user"
    
    return UserRepository.create(db, user_in, role=role)

@router.post("/login", response_model=Token)
def login(login_data: LoginRequest, db: Session = Depends(get_db)) -> Any:
    """Login with JSON email and password."""
    user = UserRepository.get_by_email(db, email=login_data.email)
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    access_token = create_access_token(subject=user.email, role=user.role)
    refresh_token = create_refresh_token(subject=user.email, role=user.role)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

@router.post("/login-swagger", response_model=Token, include_in_schema=False)
def login_swagger(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)) -> Any:
    """Swagger-compatible login endpoint."""
    user = UserRepository.get_by_email(db, email=form_data.username)
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Inactive user")
        
    access_token = create_access_token(subject=user.email, role=user.role)
    refresh_token = create_refresh_token(subject=user.email, role=user.role)
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer"
    }

@router.post("/refresh", response_model=Token)
def refresh_token(req: RefreshTokenRequest, db: Session = Depends(get_db)) -> Any:
    """Refresh JWT access token."""
    payload = decode_token(req.refresh_token)
    if not payload or not payload.get("refresh"):
        raise HTTPException(status_code=400, detail="Invalid refresh token")
        
    email = payload.get("sub")
    user = UserRepository.get_by_email(db, email=email)
    if not user or not user.is_active:
        raise HTTPException(status_code=400, detail="Invalid user or user is inactive")
        
    access_token = create_access_token(subject=user.email, role=user.role)
    # Generate new refresh token to slide the session window
    new_refresh = create_refresh_token(subject=user.email, role=user.role)
    
    return {
        "access_token": access_token,
        "refresh_token": new_refresh,
        "token_type": "bearer"
    }

@router.get("/me", response_model=UserOut)
def read_current_user(current_user: User = Depends(get_current_user)) -> Any:
    """Get profile of current logged in user."""
    return current_user

@router.put("/profile", response_model=UserOut)
def update_profile(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Any:
    """Update profile settings of current user."""
    # Ensure role is not updated unless user is admin
    if user_update.role and current_user.role != "admin":
        user_update.role = None
        
    if user_update.email:
        existing = UserRepository.get_by_email(db, email=user_update.email)
        if existing and existing.id != current_user.id:
            raise HTTPException(status_code=400, detail="Email already taken")
            
    return UserRepository.update(db, db_obj=current_user, obj_in=user_update)
