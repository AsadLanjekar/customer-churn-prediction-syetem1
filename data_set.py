# ==============================================================================
# LEGACY DATASET GENERATOR - DO NOT USE FOR PRODUCTION ML PIPELINE
# ------------------------------------------------------------------------------
# This script was used to generate an early synthetic SaaS churn dataset.
# The production ML pipeline for this project has migrated to the authoritative
# IBM Telco Customer Churn dataset (Telco-Customer-Churn.csv).
# Keep this file strictly for historical reference.
# ==============================================================================

import pandas as pd
import numpy as np

# Reproducible results
np.random.seed(42)

n = 6500

countries = ["India", "USA", "Canada", "UK", "Germany", "Brazil"]
monthly_fees = [9.99, 14.99, 19.99]

df = pd.DataFrame({
    "user_id": range(1, n + 1),
    "age": np.random.randint(18, 61, n),
    "country": np.random.choice(countries, n),
    "avg_session_time": np.round(np.random.uniform(10, 60, n), 1),
    "courses_completed": np.random.randint(0, 16, n),
    "subscription_months": np.random.randint(1, 37, n),
    "monthly_fee": np.random.choice(monthly_fees, n),
    "support_tickets": np.random.randint(0, 10, n),
    "last_login_days": np.random.randint(0, 31, n)
})

# Generate churn with some realistic patterns
churn_prob = (
    0.2
    + (df["last_login_days"] / 30) * 0.4
    + (df["support_tickets"] / 10) * 0.2
    - (df["courses_completed"] / 15) * 0.2
)

churn_prob = np.clip(churn_prob, 0, 1)

df["churn"] = np.random.binomial(1, churn_prob)

print(df.head())

# Save CSV
df.to_csv("churn_dataset.csv", index=False)

print("Dataset saved as churn_dataset.csv")
