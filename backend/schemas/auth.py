"""
Pydantic Schemas for Authentication & User Management
"""

import re
from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator


class UserRegisterRequest(BaseModel):
    """
    Public registration request.
    Strictly forbids role assignment by client; role is enforced as ANALYST server-side.
    """
    model_config = ConfigDict(extra="forbid")

    username: str = Field(
        ...,
        min_length=3,
        max_length=50,
        description="Unique username containing letters, numbers, underscores, or hyphens"
    )
    email: EmailStr = Field(..., description="Corporate email address")
    password: str = Field(
        ...,
        min_length=8,
        max_length=128,
        description="Secure user password (minimum 8 characters)"
    )

    @field_validator("username")
    @classmethod
    def validate_username_chars(cls, v: str) -> str:
        clean = v.strip()
        if not re.match(r"^[a-zA-Z0-9_\-]+$", clean):
            raise ValueError("Username may only contain letters, numbers, underscores, and hyphens.")
        return clean


class AdminUserCreateRequest(BaseModel):
    """
    Administrative user provisioning request.
    Only accessible by authenticated ADMIN users.
    """
    model_config = ConfigDict(extra="forbid")

    username: str = Field(..., min_length=3, max_length=50, description="Unique username")
    email: EmailStr = Field(..., description="Corporate email address")
    password: str = Field(..., min_length=8, max_length=128, description="Secure user password")
    role: Literal["ADMIN", "ANALYST"] = Field(default="ANALYST", description="Assigned corporate role")

    @field_validator("username")
    @classmethod
    def validate_username_chars(cls, v: str) -> str:
        clean = v.strip()
        if not re.match(r"^[a-zA-Z0-9_\-]+$", clean):
            raise ValueError("Username may only contain letters, numbers, underscores, and hyphens.")
        return clean


class UserLoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr = Field(..., description="Corporate email address")
    password: str = Field(..., min_length=1, description="User password")


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: str
    role: str
    is_active: bool
    created_at: Optional[datetime] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse
