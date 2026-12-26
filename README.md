# RetentionAI — Customer Churn Prediction System

RetentionAI is a full-stack customer churn prediction and retention management application combining a **FastAPI + PostgreSQL** backend, a **Next.js + TypeScript** dashboard, and a **scikit-learn / XGBoost** machine learning pipeline trained on the IBM Telco Customer Churn dataset.

---

## 1. Problem Statement & Objectives

Subscription and telecommunications businesses face recurring revenue loss when customers cancel services without early intervention. Identifying at-risk accounts early requires combining predictive modeling with an operational workflow where analysts can inspect customer profiles, score churn risk, and track historical assessments.

**Project Objectives:**
- Predict customer churn probability from 19 demographic, service, and billing features using a reproducible ML pipeline.
- Tune the decision threshold (`0.35`) using out-of-fold cross-validation to prioritize churn recall without sacrificing overall balance.
- Persist customer records, user accounts, and prediction audit logs in PostgreSQL with Alembic migrations.
- Provide a role-aware web interface for running assessments, browsing customer cohorts, reviewing prediction history, and inspecting model evaluation metrics.

---

## 2. Implemented Features

- **ML Inference Pipeline**: Pre-trained XGBoost classifier (`backend/artifacts/churn_pipeline.joblib`) served via FastAPI (`POST /api/predict`) with Pydantic v2 input validation and risk tiering (`LOW`, `MEDIUM`, `HIGH`).
- **Authentication & RBAC**: User registration (`ANALYST` role enforced server-side), login with JWT Bearer tokens (`PyJWT`), `bcrypt` password hashing, and `ADMIN`-only user provisioning (`POST /api/auth/users`).
- **Customer Management**: Paginated customer listing, search filtering, creation, updates, deletion, and per-customer prediction timelines (`/api/customers`).
- **Prediction Audit History**: Append-only PostgreSQL prediction log with pagination and filtering by `customer_id` and `risk_level` (`/api/predictions`).
- **Portfolio & Retention Analytics**: Live database-derived dashboard KPIs, risk distributions, contract breakdowns, and tenure cohort metrics (`/api/analytics/dashboard`, `/api/analytics/overview`).
- **Interactive Web UI**: Next.js App Router dashboard with light/dark theme support, client-side input validation, model performance views (`/model-info`), and CSV export on the history view.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js `16.2.10` (App Router), React `19.2.4`, TypeScript `^5`, Tailwind CSS `^4`, `lucide-react` |
| **Backend** | FastAPI, Uvicorn, Pydantic v2, Python |
| **Database & Migrations** | PostgreSQL, SQLAlchemy, Alembic, `psycopg2-binary` |
| **Auth & Security** | PyJWT, `bcrypt`, `passlib`, `email-validator` |
| **ML & Evaluation** | `scikit-learn`, `xgboost`, `pandas`, `numpy`, `joblib`, `matplotlib`, `seaborn` |
| **Testing** | `pytest`, `httpx` (backend); Node.js built-in test runner `node --test` & ESLint (frontend) |

---

## 4. System Architecture

```mermaid
flowchart TD
    User([User / Analyst]) --> NextUI[Next.js App Router UI<br/>frontend/]
    NextUI --> AuthContext[AuthContext & Client Session<br/>frontend/src/context/AuthContext.tsx]
    NextUI --> APIService[API Client<br/>frontend/src/services/api.ts]

    APIService -->|HTTP / JSON + Bearer JWT| FastAPI[FastAPI Backend<br/>backend/app.py]

    FastAPI --> AuthDep[JWT Auth & RBAC<br/>backend/services/auth_service.py]
    FastAPI --> MLService[ML Inference Service<br/>backend/services/prediction_service.py]
    FastAPI --> DBGate[Database Target Check<br/>backend/db/safety.py]
    DBGate --> SQLA[SQLAlchemy ORM & Pool<br/>backend/db/database.py]

    SQLA --> PG[(PostgreSQL<br/>retentionai)]
    PG --> UsersTable[(users)]
    PG --> CustTable[(customers)]
    PG --> PredsTable[(predictions)]
```

### Repository Layout

```text
Customer_Churn/
├── alembic/                    # Database migration scripts and environment
├── alembic.ini                 # Alembic configuration (loads DATABASE_URL dynamically)
├── backend/
│   ├── app.py                  # FastAPI application entrypoint and core endpoints
│   ├── artifacts/              # Tracked ML pipeline, schema, metadata, and evaluation PNGs
│   ├── db/                     # SQLAlchemy engine, models, session, and DB target check
│   ├── routes/                 # Modular API routers (auth, customers, predictions, analytics)
│   ├── schemas/                # Pydantic request/response schemas
│   ├── services/               # Business logic for auth, inference, customers, analytics
│   ├── tests/                  # Pytest unit and integration tests
│   ├── predict.py              # Standalone inference helper
│   ├── seed.py                 # Optional idempotent database seeder
│   ├── train_model.py          # Model training and evaluation script
│   └── test_reproducibility.py # Training/artifact reproducibility check
├── frontend/
│   ├── src/app/                # Next.js App Router pages
│   ├── src/components/         # Layout and UI components
│   ├── src/context/            # AuthContext and ThemeContext
│   ├── src/services/           # API client, validation, and Node tests
│   └── src/types/              # TypeScript interfaces
├── data_set.py                 # Legacy synthetic dataset generator (historical reference only)
└── requirements.txt            # Python dependencies
```

---

## 5. Machine Learning Workflow & Evaluation

### Dataset Description & Source
- **Dataset**: IBM Telco Customer Churn dataset (`Telco-Customer-Churn.csv`).
- **Size & Cleaning**: `7,043` raw rows; `11` rows with blank `TotalCharges` (`tenure = 0`) are removed during cleaning, leaving `7,032` samples (`26.58%` churn rate).
- **Split**: Stratified 80/20 split (`5,625` training samples, `1,407` untouched test samples, `random_state = 42`).
- **Features**: `19` customer attributes (`gender`, `SeniorCitizen`, `Partner`, `Dependents`, `tenure`, `PhoneService`, `MultipleLines`, `InternetService`, `OnlineSecurity`, `OnlineBackup`, `DeviceProtection`, `TechSupport`, `StreamingTV`, `StreamingMovies`, `Contract`, `PaperlessBilling`, `PaymentMethod`, `MonthlyCharges`, `TotalCharges`).

### Model Training & Threshold Methodology
Defined in [backend/train_model.py](backend/train_model.py) and recorded in [backend/artifacts/model_metadata.json](backend/artifacts/model_metadata.json):
1. Preprocessing via `ColumnTransformer` (`StandardScaler` for numeric features, `OneHotEncoder` for categorical features).
2. Baseline comparison across Logistic Regression, Random Forest, and XGBoost.
3. Hyperparameter tuning for `XGBClassifier` (`n_estimators=150`, `max_depth=3`, `learning_rate=0.03`, `subsample=0.8`, `colsample_bytree=0.8`).
4. Decision threshold selection (`0.35`) performed strictly on **5-fold Stratified Cross-Validation Out-Of-Fold (OOF)** probabilities on `X_train`—leaving `X_test` untouched until final evaluation.

### Verified Evaluation Results (Untouched Test Set, `n = 1,407`)

| Configuration | Accuracy | Precision | Recall | F1-Score | ROC-AUC |
| :--- | :---: | :---: | :---: | :---: | :---: |
| Tuned XGBoost @ `0.50` (default) | 0.7946 | 0.6471 | 0.5000 | 0.5641 | 0.8396 |
| **Tuned XGBoost @ `0.35` (selected)** | **0.7768** | **0.5615** | **0.7326** | **0.6357** | **0.8396** |

Top global churn drivers in `model_metadata.json`: `Contract = Month-to-month` (0.2702), `OnlineSecurity = No` (0.1329), `TechSupport = No` (0.0814), `InternetService = Fiber optic` (0.0556), `InternetService = DSL` (0.0462), and `tenure` (0.0305).

### Model Artifacts & Retraining Requirements
- **Inference**: The trained pipeline (`backend/artifacts/churn_pipeline.joblib`), feature schema, and metadata are **tracked in Git**. You do **not** need `Telco-Customer-Churn.csv` to run the backend, frontend, or tests.
- **Retraining (Optional)**: `Telco-Customer-Churn.csv` is excluded from Git (`*.csv` in `.gitignore`). To retrain the model, download the public IBM Telco Customer Churn CSV (available on Kaggle / IBM sample datasets), place it at the repository root as `Telco-Customer-Churn.csv`, and run:
  ```bash
  python backend/train_model.py
  ```

---

## 6. Local Setup & Installation

### Prerequisites
- Python 3.10+
- Node.js 20+ and `npm`
- PostgreSQL 14+

### 1. Clone the Repository

```bash
git clone https://github.com/AsadLanjekar/customer-churn-prediction-syetem1.git
cd customer-churn-prediction-syetem1
```

### 2. Backend Setup

```powershell
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cd ..
```

### 4. Environment Variable Configuration

Create `backend/.env` from `backend/.env.example` and `frontend/.env.local` from `frontend/.env.example`:

**`backend/.env`** (never commit this file):
```ini
ENVIRONMENT=development
ALLOWED_DATABASE_NAME=retentionai
DATABASE_URL=postgresql+psycopg2://<postgres_user>:<password>@localhost:5432/retentionai
# TEST_DATABASE_URL=postgresql+psycopg2://<postgres_user>:<password>@localhost:5432/retentionai_test
JWT_SECRET_KEY=<replace-with-a-secure-random-secret-at-least-32-chars>
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60
BACKEND_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Optional: only required if running backend/seed.py
SEED_ADMIN_EMAIL=admin@retentionai.internal
SEED_ADMIN_PASSWORD=<replace-with-strong-admin-password>
SEED_ANALYST_EMAIL=analyst@retentionai.internal
SEED_ANALYST_PASSWORD=<replace-with-strong-analyst-password>
```

| Variable | Required | Purpose | Where Consumed |
| :--- | :---: | :--- | :--- |
| `ENVIRONMENT` | No (default `development`) | Runtime mode (`development`, `testing`, `production`) | `backend/db/safety.py` |
| `ALLOWED_DATABASE_NAME` | Dev: No (default `retentionai`), Prod: Yes | Expected target database name (protected names always blocked) | `backend/db/safety.py` |
| `DATABASE_URL` | Yes (dev/prod) | PostgreSQL connection string | `backend/db/database.py`, `alembic/env.py` |
| `TEST_DATABASE_URL` | Yes when `ENVIRONMENT=testing` | Isolated PostgreSQL test database URL (must target `retentionai_test`) | `backend/db/safety.py` |
| `JWT_SECRET_KEY` | Yes | HMAC signing secret for JWT tokens | `backend/services/auth_service.py` |
| `JWT_ALGORITHM` | No (default `HS256`) | JWT signing algorithm | `backend/services/auth_service.py` |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | No (default `60`) | Token expiration in minutes | `backend/services/auth_service.py` |
| `BACKEND_ALLOWED_ORIGINS` | No (default `http://localhost:3000,http://127.0.0.1:3000`) | Comma-separated CORS origins | `backend/app.py` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Optional | Initial admin account for `backend.seed` | `backend/seed.py` |
| `SEED_ANALYST_EMAIL` / `SEED_ANALYST_PASSWORD` | Optional | Initial analyst account for `backend.seed` | `backend/seed.py` |

**`frontend/.env.local`**:
```ini
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### 5. Database Setup & Migrations

> **Note:** `backend/db/safety.py` enforces that `DATABASE_URL` targets a PostgreSQL database named `retentionai`.

Create the `retentionai` database and apply Alembic migrations:

```bash
psql -U postgres -h 127.0.0.1 -p 5432 -c "CREATE DATABASE retentionai;"
```

```powershell
# Windows (PowerShell)
.\venv\Scripts\python.exe -m alembic upgrade head
```

```bash
# macOS / Linux
python -m alembic upgrade head
```

*(Optional)* Seed baseline users and sample customers (requires `SEED_ADMIN_PASSWORD` / `SEED_ANALYST_PASSWORD` in `backend/.env`):

```bash
python -m backend.seed
```

---

## 7. Running the Application

Start the backend and frontend in separate terminals:

**Terminal 1 — FastAPI Backend:**
```powershell
# Windows (PowerShell)
.\venv\Scripts\python.exe -m uvicorn backend.app:app --reload --host 127.0.0.1 --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Interactive Swagger Docs: `http://127.0.0.1:8000/docs`

**Terminal 2 — Next.js Frontend:**
```bash
cd frontend
npm run dev
```
- Web Application: `http://localhost:3000`

---

## 8. API Documentation

### Public Endpoints
- `GET /health` — Backend operational status and ML model readiness.
- `GET /api/model-info` — Trained model metadata, hyperparameters, and evaluation metrics.
- `GET /api/model/feature-importance` — Top 10 predictive churn drivers.
- `POST /api/auth/register` — Register a new user (`ANALYST` role enforced server-side).
- `POST /api/auth/login` — Authenticate with email/password and receive a Bearer JWT.

### Protected Endpoints (`Authorization: Bearer <token>`)
- `POST /api/predict` — Run churn inference on 19 customer features and persist the prediction to PostgreSQL.
- `GET /api/auth/me` — Current authenticated user profile.
- `POST /api/auth/users` — *(ADMIN only)* Provision user accounts with explicit roles.
- `GET /api/customers`, `POST /api/customers` — Paginated customer listing/search and creation.
- `GET /api/customers/{customer_id}`, `PUT /api/customers/{customer_id}`, `DELETE /api/customers/{customer_id}` — Customer details, updates, and deletion.
- `GET /api/predictions`, `GET /api/predictions/{prediction_id}`, `GET /api/customers/{customer_id}/predictions` — Historical prediction audit logs.
- `GET /api/analytics/dashboard`, `GET /api/analytics/overview` — Aggregated portfolio and cohort retention analytics.

---

## 9. Testing

### Backend Offline Unit Tests (No PostgreSQL Required)
```powershell
.\venv\Scripts\python.exe -m pytest backend/tests/test_db_safety.py backend/tests/test_cleanup_helpers.py -v
```

### Backend Integration Tests (Requires Isolated `retentionai_test` PostgreSQL DB)
```powershell
$env:ENVIRONMENT="testing"
$env:TEST_DATABASE_URL="postgresql+psycopg2://<user>:<password>@localhost:5432/retentionai_test"
.\venv\Scripts\python.exe -m pytest backend/tests -v
```

### Frontend Tests, Linting & Build
```bash
cd frontend
npm test                  # Offline unit tests
npm run lint              # ESLint check
npm run build             # Production build (requires internet for Google Fonts Lato)
npm run test:integration  # Live backend integration tests (requires FastAPI + PostgreSQL)
```

---

## 10. Known Limitations & Future Improvements

### Known Limitations
- **Client-Side Token Storage**: The frontend stores JWT tokens in browser `localStorage` rather than `HttpOnly` cookies.
- **Stateless Logout & Rate Limiting**: Logout clears client state only; server-side token revocation and endpoint rate limiting are not implemented.
- **No Deployment Configs**: No `Dockerfile`, `docker-compose.yml`, or CI/CD workflows are currently included.

### Future Improvements
- Add a GitHub Actions CI workflow for automated backend and frontend checks.
- Move JWT session storage to `HttpOnly`, `SameSite` cookies and add rate limiting on authentication endpoints.
- Add containerization (`Dockerfile` / `docker-compose.yml`) for one-command local startup.

---

## 11. Contributing & License

- **Contributing**: See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, branch/commit conventions, and pull request guidelines.
- **License**: Released under the [MIT License](LICENSE).
