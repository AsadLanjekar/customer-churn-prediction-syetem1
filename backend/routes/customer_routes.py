"""
Customer Management API Endpoints for RetentionAI
Protected by JWT authentication.
"""

from typing import Optional
from fastapi import APIRouter, Depends, Query, status, HTTPException
from sqlalchemy.orm import Session

from backend.db.session import get_db
from backend.db.models import User
from backend.schemas.customer import (
    CustomerCreate,
    CustomerUpdate,
    CustomerResponse,
    CustomerListResponse,
)
from backend.services.auth_service import get_current_user
from backend.services.customer_service import (
    list_customers,
    get_customer_by_id,
    create_customer,
    update_customer,
    delete_customer,
    to_customer_response,
)

router = APIRouter(prefix="/api/customers", tags=["Customers"])


@router.get(
    "",
    response_model=CustomerListResponse,
    summary="List and search customers with pagination"
)
def get_customers(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(15, ge=1, le=100, description="Items per page"),
    search: Optional[str] = Query(None, description="Search by customer ID or attributes"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve paginated list of customers with optional search filtering."""
    items, total, pages = list_customers(db, page=page, page_size=page_size, search=search)
    return CustomerListResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        pages=pages
    )


@router.get(
    "/{customer_id}",
    response_model=CustomerResponse,
    summary="Get detailed customer record"
)
def get_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Retrieve full customer record including latest risk assessment."""
    customer = get_customer_by_id(db, customer_id)
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID '{customer_id}' not found."
        )
    return to_customer_response(customer)


@router.post(
    "",
    response_model=CustomerResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new customer"
)
def add_customer(
    data: CustomerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new customer record."""
    return create_customer(db, data)


@router.put(
    "/{customer_id}",
    response_model=CustomerResponse,
    summary="Update an existing customer"
)
def edit_customer(
    customer_id: str,
    data: CustomerUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update fields on an existing customer."""
    return update_customer(db, customer_id, data)


@router.delete(
    "/{customer_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a customer"
)
def remove_customer(
    customer_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete customer and associated prediction records."""
    delete_customer(db, customer_id)
    return None
