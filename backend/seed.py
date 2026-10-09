"""
Standalone Database Seeder for RetentionAI (Development / Demo only)
Usage:
    python -m backend.seed
Seeds initial admin user and baseline customer records into 'retentionai' database.
Does NOT run automatically on startup.
"""

import os
import sys

# Ensure project root in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.db.safety import (
    load_local_env,
    validate_database_url,
    verify_active_database_connection
)

load_local_env()

from backend.db.database import SessionLocal, DATABASE_URL, engine
from backend.db.models import User, Customer, Prediction
from backend.services.auth_service import get_password_hash
from backend.services.prediction_service import load_artifacts, predict_single_customer

# Verify database isolation before proceeding
validate_database_url(DATABASE_URL)


def seed_database():
    # Pre-flight check on live connection
    with engine.connect() as conn:
        verify_active_database_connection(conn)

    db = SessionLocal()
    try:
        print("Connected to verified database: retentionai")

        # 1. Seed Users (Idempotent & Secure)
        admin_email = os.getenv("SEED_ADMIN_EMAIL", "admin@retentionai.internal")
        admin_password = os.getenv("SEED_ADMIN_PASSWORD")

        admin = db.query(User).filter(User.email == admin_email).first()
        if not admin:
            if admin_password:
                admin = User(
                    username="admin",
                    email=admin_email,
                    password_hash=get_password_hash(admin_password),
                    role="ADMIN",
                    is_active=True
                )
                db.add(admin)
                print(f"Created initial admin user: {admin_email} (configured via SEED_ADMIN_PASSWORD)")
            else:
                print(f"Admin user {admin_email} does not exist, but SEED_ADMIN_PASSWORD is not set. Skipping admin creation.")
        else:
            print(f"Admin user {admin_email} already exists. Leaving existing credentials intact.")

        analyst_email = os.getenv("SEED_ANALYST_EMAIL", "analyst@retentionai.internal")
        analyst_password = os.getenv("SEED_ANALYST_PASSWORD")

        analyst = db.query(User).filter(User.email == analyst_email).first()
        if not analyst:
            if analyst_password:
                analyst = User(
                    username="analyst",
                    email=analyst_email,
                    password_hash=get_password_hash(analyst_password),
                    role="ANALYST",
                    is_active=True
                )
                db.add(analyst)
                print(f"Created initial analyst user: {analyst_email} (configured via SEED_ANALYST_PASSWORD)")
            else:
                print(f"Analyst user {analyst_email} does not exist, but SEED_ANALYST_PASSWORD is not set. Skipping analyst creation.")
        else:
            print(f"Analyst user {analyst_email} already exists. Leaving existing credentials intact.")

        db.commit()

        # 2. Seed Baseline Sample Customers if empty
        cust_count = db.query(Customer).count()
        if cust_count == 0:
            print("Seeding initial baseline customer cohort...")
            load_artifacts()

            sample_customers = [
                {
                    "customer_id": "7590-VHVEG",
                    "gender": "Female",
                    "SeniorCitizen": 0,
                    "Partner": "Yes",
                    "Dependents": "No",
                    "tenure": 1,
                    "PhoneService": "No",
                    "MultipleLines": "No phone service",
                    "InternetService": "DSL",
                    "OnlineSecurity": "No",
                    "OnlineBackup": "Yes",
                    "DeviceProtection": "No",
                    "TechSupport": "No",
                    "StreamingTV": "No",
                    "StreamingMovies": "No",
                    "Contract": "Month-to-month",
                    "PaperlessBilling": "Yes",
                    "PaymentMethod": "Electronic check",
                    "MonthlyCharges": 29.85,
                    "TotalCharges": 29.85
                },
                {
                    "customer_id": "5575-GNVDE",
                    "gender": "Male",
                    "SeniorCitizen": 0,
                    "Partner": "No",
                    "Dependents": "No",
                    "tenure": 34,
                    "PhoneService": "Yes",
                    "MultipleLines": "No",
                    "InternetService": "DSL",
                    "OnlineSecurity": "Yes",
                    "OnlineBackup": "No",
                    "DeviceProtection": "Yes",
                    "TechSupport": "No",
                    "StreamingTV": "No",
                    "StreamingMovies": "No",
                    "Contract": "One year",
                    "PaperlessBilling": "No",
                    "PaymentMethod": "Mailed check",
                    "MonthlyCharges": 56.95,
                    "TotalCharges": 1889.50
                },
                {
                    "customer_id": "3668-QPYBK",
                    "gender": "Male",
                    "SeniorCitizen": 0,
                    "Partner": "No",
                    "Dependents": "No",
                    "tenure": 2,
                    "PhoneService": "Yes",
                    "MultipleLines": "No",
                    "InternetService": "DSL",
                    "OnlineSecurity": "Yes",
                    "OnlineBackup": "Yes",
                    "DeviceProtection": "No",
                    "TechSupport": "No",
                    "StreamingTV": "No",
                    "StreamingMovies": "No",
                    "Contract": "Month-to-month",
                    "PaperlessBilling": "Yes",
                    "PaymentMethod": "Mailed check",
                    "MonthlyCharges": 53.85,
                    "TotalCharges": 108.15
                },
                {
                    "customer_id": "7795-CFOCW",
                    "gender": "Male",
                    "SeniorCitizen": 0,
                    "Partner": "No",
                    "Dependents": "No",
                    "tenure": 45,
                    "PhoneService": "No",
                    "MultipleLines": "No phone service",
                    "InternetService": "DSL",
                    "OnlineSecurity": "Yes",
                    "OnlineBackup": "No",
                    "DeviceProtection": "Yes",
                    "TechSupport": "Yes",
                    "StreamingTV": "No",
                    "StreamingMovies": "No",
                    "Contract": "One year",
                    "PaperlessBilling": "No",
                    "PaymentMethod": "Bank transfer (automatic)",
                    "MonthlyCharges": 42.30,
                    "TotalCharges": 1840.75
                },
                {
                    "customer_id": "9237-HQITU",
                    "gender": "Female",
                    "SeniorCitizen": 0,
                    "Partner": "No",
                    "Dependents": "No",
                    "tenure": 2,
                    "PhoneService": "Yes",
                    "MultipleLines": "No",
                    "InternetService": "Fiber optic",
                    "OnlineSecurity": "No",
                    "OnlineBackup": "No",
                    "DeviceProtection": "No",
                    "TechSupport": "No",
                    "StreamingTV": "No",
                    "StreamingMovies": "No",
                    "Contract": "Month-to-month",
                    "PaperlessBilling": "Yes",
                    "PaymentMethod": "Electronic check",
                    "MonthlyCharges": 70.70,
                    "TotalCharges": 151.65
                },
                {
                    "customer_id": "9305-CDSKC",
                    "gender": "Female",
                    "SeniorCitizen": 0,
                    "Partner": "No",
                    "Dependents": "No",
                    "tenure": 8,
                    "PhoneService": "Yes",
                    "MultipleLines": "Yes",
                    "InternetService": "Fiber optic",
                    "OnlineSecurity": "No",
                    "OnlineBackup": "No",
                    "DeviceProtection": "Yes",
                    "TechSupport": "No",
                    "StreamingTV": "Yes",
                    "StreamingMovies": "Yes",
                    "Contract": "Month-to-month",
                    "PaperlessBilling": "Yes",
                    "PaymentMethod": "Electronic check",
                    "MonthlyCharges": 99.65,
                    "TotalCharges": 820.50
                }
            ]

            for c in sample_customers:
                cust = Customer(
                    customer_id=c["customer_id"],
                    gender=c["gender"],
                    senior_citizen=c["SeniorCitizen"],
                    partner=c["Partner"],
                    dependents=c["Dependents"],
                    tenure=c["tenure"],
                    phone_service=c["PhoneService"],
                    multiple_lines=c["MultipleLines"],
                    internet_service=c["InternetService"],
                    online_security=c["OnlineSecurity"],
                    online_backup=c["OnlineBackup"],
                    device_protection=c["DeviceProtection"],
                    tech_support=c["TechSupport"],
                    streaming_tv=c["StreamingTV"],
                    streaming_movies=c["StreamingMovies"],
                    contract=c["Contract"],
                    paperless_billing=c["PaperlessBilling"],
                    payment_method=c["PaymentMethod"],
                    monthly_charges=c["MonthlyCharges"],
                    total_charges=c["TotalCharges"]
                )
                db.add(cust)
                db.flush()

                # Run actual ML prediction to seed initial prediction record
                features = {k: v for k, v in c.items() if k != "customer_id"}
                pred_result = predict_single_customer(features)

                pred = Prediction(
                    customer_id=cust.customer_id,
                    churn_probability=pred_result["churn_probability"],
                    prediction=pred_result["prediction"],
                    prediction_label=pred_result["prediction_label"],
                    risk_level=pred_result["risk_level"],
                    threshold=pred_result["threshold"],
                    model_name=pred_result["model_name"],
                    model_version=pred_result["model_version"]
                )
                db.add(pred)

            db.commit()
            print(f"Successfully seeded {len(sample_customers)} baseline customers and predictions.")
        else:
            print(f"Database already contains {cust_count} customers. Skipping customer seed.")

    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
