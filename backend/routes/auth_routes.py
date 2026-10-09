"""
Authentication API Endpoints for RetentionAI
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.db.session import get_db
from backend.db.models import User
from backend.schemas.auth import (
    UserRegisterRequest,
    AdminUserCreateRequest,
    UserLoginRequest,
    UserResponse,
    TokenResponse,
)
from backend.services.auth_service import (
    get_password_hash,
    verify_password,
    create_access_token,
    get_current_user,
    require_roles,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new user (Analyst role)"
)
def register_user(data: UserRegisterRequest, db: Session = Depends(get_db)):
    """
    Public registration endpoint.
    Strictly creates ANALYST role accounts. Clients cannot self-assign ADMIN privileges.
    """
    # Check if username or email already exists
    if db.query(User).filter(User.username == data.username).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Username '{data.username}' is already registered."
        )
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Email address '{data.email}' is already registered."
        )

    user = User(
        username=data.username,
        email=data.email,
        password_hash=get_password_hash(data.password),
        role="ANALYST",  # Enforced server-side
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post(
    "/users",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Provision a user with specific role (ADMIN only)"
)
def create_user_by_admin(
    data: AdminUserCreateRequest,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles(["ADMIN"]))
):
    """
    Administrative endpoint to provision users with arbitrary roles (ADMIN or ANALYST).
    Protected: Only authenticated ADMIN users may access this.
    """
    if db.query(User).filter(User.username == data.username).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Username '{data.username}' is already registered."
        )
    if db.query(User).filter(User.email == data.email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Email address '{data.email}' is already registered."
        )

    user = User(
        username=data.username,
        email=data.email,
        password_hash=get_password_hash(data.password),
        role=data.role,
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate and receive JWT token"
)
def login_user(data: UserLoginRequest, db: Session = Depends(get_db)):
    """Authenticate user with email and password, returning a signed JWT bearer token."""
    user = db.query(User).filter(User.email == data.email).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
            headers={"WWW-Authenticate": "Bearer"}
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is deactivated. Contact an administrator."
        )

    token = create_access_token(data={"sub": str(user.id), "role": user.role})
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current authenticated user profile"
)
def get_current_user_profile(current_user: User = Depends(get_current_user)):
    """Return identity and role of currently authenticated session."""
    return current_user
