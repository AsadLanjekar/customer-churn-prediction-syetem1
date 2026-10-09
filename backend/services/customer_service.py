"""
Customer Service Layer for RetentionAI
Handles CRUD operations and pagination for PostgreSQL Customer entities.
"""

from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc
from fastapi import HTTPException, status

from backend.db.models import Customer, Prediction
from backend.schemas.customer import CustomerCreate, CustomerUpdate, CustomerResponse, CustomerPredictionBrief


def get_customer_by_id(db: Session, customer_id: str) -> Optional[Customer]:
    """Retrieve customer by unique customer_id."""
    return db.query(Customer).filter(Customer.customer_id == customer_id).first()


def to_customer_response(customer: Customer) -> CustomerResponse:
    """Format Customer model to CustomerResponse with alias mapping and latest prediction."""
    latest_pred = None
    if customer.predictions:
        p = customer.predictions[0]
        latest_pred = CustomerPredictionBrief(
            id=p.id,
            churn_probability=p.churn_probability,
            prediction=p.prediction,
            prediction_label=p.prediction_label,
            risk_level=p.risk_level,
            created_at=p.created_at
        )

    return CustomerResponse(
        id=customer.id,
        customer_id=customer.customer_id,
        gender=customer.gender,
        senior_citizen=customer.senior_citizen,
        partner=customer.partner,
        dependents=customer.dependents,
        tenure=customer.tenure,
        phone_service=customer.phone_service,
        multiple_lines=customer.multiple_lines,
        internet_service=customer.internet_service,
        online_security=customer.online_security,
        online_backup=customer.online_backup,
        device_protection=customer.device_protection,
        tech_support=customer.tech_support,
        streaming_tv=customer.streaming_tv,
        streaming_movies=customer.streaming_movies,
        contract=customer.contract,
        paperless_billing=customer.paperless_billing,
        payment_method=customer.payment_method,
        monthly_charges=customer.monthly_charges,
        total_charges=customer.total_charges,
        created_at=customer.created_at,
        updated_at=customer.updated_at,
        latest_prediction=latest_pred
    )


def list_customers(
    db: Session,
    page: int = 1,
    page_size: int = 15,
    search: Optional[str] = None
) -> Tuple[List[CustomerResponse], int, int]:
    """
    Paginate customers with optional search filtering across customer_id, contract, payment_method.
    Returns (items, total_count, total_pages).
    """
    query = db.query(Customer)

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Customer.customer_id.ilike(search_term),
                Customer.contract.ilike(search_term),
                Customer.internet_service.ilike(search_term),
                Customer.payment_method.ilike(search_term)
            )
        )

    total = query.count()
    total_pages = (total + page_size - 1) // page_size if total > 0 else 1

    records = (
        query.order_by(desc(Customer.created_at))
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    items = [to_customer_response(c) for c in records]
    return items, total, total_pages


def create_customer(db: Session, data: CustomerCreate) -> CustomerResponse:
    """Create a new customer record."""
    existing = get_customer_by_id(db, data.customer_id)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Customer with ID '{data.customer_id}' already exists."
        )

    customer = Customer(
        customer_id=data.customer_id,
        gender=data.gender,
        senior_citizen=data.SeniorCitizen,
        partner=data.Partner,
        dependents=data.Dependents,
        tenure=data.tenure,
        phone_service=data.PhoneService,
        multiple_lines=data.MultipleLines,
        internet_service=data.InternetService,
        online_security=data.OnlineSecurity,
        online_backup=data.OnlineBackup,
        device_protection=data.DeviceProtection,
        tech_support=data.TechSupport,
        streaming_tv=data.StreamingTV,
        streaming_movies=data.StreamingMovies,
        contract=data.Contract,
        paperless_billing=data.PaperlessBilling,
        payment_method=data.PaymentMethod,
        monthly_charges=data.MonthlyCharges,
        total_charges=data.TotalCharges
    )
    db.add(customer)
    db.commit()
    db.refresh(customer)
    return to_customer_response(customer)


def update_customer(db: Session, customer_id: str, data: CustomerUpdate) -> CustomerResponse:
    """Update fields of an existing customer."""
    customer = get_customer_by_id(db, customer_id)
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID '{customer_id}' not found."
        )

    field_mappings = {
        "SeniorCitizen": "senior_citizen",
        "Partner": "partner",
        "Dependents": "dependents",
        "PhoneService": "phone_service",
        "MultipleLines": "multiple_lines",
        "InternetService": "internet_service",
        "OnlineSecurity": "online_security",
        "OnlineBackup": "online_backup",
        "DeviceProtection": "device_protection",
        "TechSupport": "tech_support",
        "StreamingTV": "streaming_tv",
        "StreamingMovies": "streaming_movies",
        "Contract": "contract",
        "PaperlessBilling": "paperless_billing",
        "PaymentMethod": "payment_method",
        "MonthlyCharges": "monthly_charges",
        "TotalCharges": "total_charges",
        "gender": "gender",
        "tenure": "tenure"
    }

    update_dict = data.model_dump(exclude_unset=True)
    for key, val in update_dict.items():
        attr_name = field_mappings.get(key, key)
        if hasattr(customer, attr_name) and val is not None:
            setattr(customer, attr_name, val)

    db.commit()
    db.refresh(customer)
    return to_customer_response(customer)


def delete_customer(db: Session, customer_id: str) -> None:
    """Delete customer and cascading predictions."""
    customer = get_customer_by_id(db, customer_id)
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Customer with ID '{customer_id}' not found."
        )
    db.delete(customer)
    db.commit()
