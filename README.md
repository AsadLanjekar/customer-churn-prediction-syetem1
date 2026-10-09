# RetentionAI — Enterprise Churn Engine

> **AI-Powered Customer Churn Prediction, Retention Intelligence & PostgreSQL Persistence System**

---

## 1. System Architecture (Phase 5 Enterprise Stack)

```mermaid
flowchart TD
    User([Enterprise User / Analyst]) --> NextUI[Next.js 16 App Router UI<br/>Stitch-based Enterprise Design]
    NextUI --> AuthContext[Auth Context & Client Session<br/>Bearer JWT in Local/Memory]
    NextUI --> APIService[Centralized API Client<br/>frontend/src/services/api.ts]
    
    APIService -->|HTTP / JSON with Bearer Token| FastAPI[FastAPI Backend Engine<br/>127.0.0.1:8000]
    
    FastAPI --> AuthMiddleware[JWT Authentication & RBAC<br/>ADMIN & ANALYST Roles]
    FastAPI --> MLService[Frozen ML Pipeline<br/>XGBoost Estimator @ 0.35 Threshold]
    FastAPI --> SafetyGate[Database Isolation Gate<br/>Strictly targets 'retentionai']
    SafetyGate --> SQLA[SQLAlchemy ORM + Connection Pool]
    
    SQLA --> PG[(PostgreSQL Database<br/>'retentionai' ONLY)]
    
    PG --> UsersTable[(users)]
    PG --> CustTable[(customers)]
    PG --> PredsTable[(predictions)]
```

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS v4, Lucide React, Lato typography, ThemeContext (Warm Light & Deep Dark).
- **Backend:** FastAPI, Python, Pydantic v2, SQLAlchemy, Alembic, PostgreSQL, PyJWT, Bcrypt.
- **Machine Learning Foundation:** Tuned XGBoost Classifier (`backend/artifacts/churn_pipeline.joblib`), ROC-AUC: 0.8396, Accuracy: 0.7768, Recall: 0.7326, Precision: 0.5615, F1: 0.6357, Optimal CV Decision Threshold: `0.35`.

---

## 2. PostgreSQL Setup & Strict Database Isolation

> [!IMPORTANT]
> **Database Isolation Guard:**
> There is a separate project on this server named **KnowRisk** using the database `knowrisk`.
> RetentionAI connects **strictly** to the isolated database **`retentionai`**.
> It will **never** alter, migrate, truncate, or connect to `knowrisk`.
> The backend enforces this isolation programmatically on engine initialization, on every raw connection event (`SELECT current_database()`), and during Alembic migrations via `backend/db/safety.py`. Any attempt to target `knowrisk` or an unexpected database fails closed immediately.

### Safe Initial Database Creation:
```bash
# Connect to PostgreSQL and create ONLY the retentionai database:
psql -U postgres -h 127.0.0.1 -p 5432 -c "CREATE DATABASE retentionai;"
```

---

## 3. Database Schema Overview

The database consists of 3 relational models defined in `backend/db/models.py`:

| Table | Primary Key | Description |
| :--- | :--- | :--- |
| **`users`** | `id` (Integer) | User accounts with `username`, `email`, `password_hash` (bcrypt), `role` (`ADMIN` or `ANALYST`), `is_active`, and timestamps. |
| **`customers`** | `id` (Integer) | Master customer entities identified by unique `customer_id` and storing the 19 IBM Telco demographic, service, and billing features. |
| **`predictions`** | `id` (Integer) | Append-only audit log linking `customer_id` (FK with cascade) to `churn_probability`, `prediction`, `prediction_label`, `risk_level`, `threshold`, `model_name`, `model_version`, and `created_at`. |

---

## 4. Alembic Migrations

Migrations are managed with Alembic and protected by the fail-closed isolation gate:

```powershell
# Run pending migrations against 'retentionai'
.\venv\Scripts\python.exe -m alembic upgrade head

# Generate a new migration (if schema changes)
.\venv\Scripts\python.exe -m alembic revision --autogenerate -m "describe changes"
```

---

## 5. Environment Variables Configuration

Environment variables must be configured locally and are never committed to version control (`.env` and `.env.local` are git-ignored).

### Backend (`backend/.env`):
```ini
# PostgreSQL connection (Points strictly to retentionai; never target knowrisk)
DATABASE_URL=postgresql+psycopg2://<user>:<password>@localhost:5432/retentionai

# JWT Authentication
JWT_SECRET_KEY=<secure-random-secret-key-at-least-32-bytes>
JWT_ALGORITHM=HS256
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=60

# Allowed CORS origins
BACKEND_ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000

# Optional: Initial credentials for running backend.seed
SEED_ADMIN_EMAIL=admin@retentionai.internal
SEED_ADMIN_PASSWORD=<your-secure-admin-password>
SEED_ANALYST_EMAIL=analyst@retentionai.internal
SEED_ANALYST_PASSWORD=<your-secure-analyst-password>
```

### Frontend (`frontend/.env.local`):
```ini
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## 6. Secure Seeding (Optional)

To seed initial default accounts and a baseline customer cohort into `retentionai`:

1. Set `SEED_ADMIN_PASSWORD` and `SEED_ANALYST_PASSWORD` in your local `backend/.env`.
2. Run the seed script:
```powershell
.\venv\Scripts\python.exe -m backend.seed
```
- Seeding is idempotent and safe: it will never overwrite existing passwords or delete existing records.
- Passwords are never printed to the terminal or logged.

---

## 7. Starting the Application

### 1. Start the Backend API Service (Terminal 1)
```powershell
.\venv\Scripts\python.exe -m uvicorn backend.app:app --reload --host 127.0.0.1 --port 8000
```
- API Base URL: `http://127.0.0.1:8000`
- Swagger UI Docs: `http://127.0.0.1:8000/docs`

### 2. Start the Frontend Development Server (Terminal 2)
```powershell
cd frontend
npm run dev
```
- Web Application: `http://localhost:3000`
- Login Page: `http://localhost:3000/login`

---

## 8. Test Execution

### Backend Tests (22 passed):
```powershell
.\venv\Scripts\python.exe -m pytest backend/tests -v
```
Verifies:
- Health check & model metadata endpoints
- ML inference & 19-feature contract validation
- Database safety gate: validates `retentionai`, rejects `knowrisk` and other targets
- Public registration privilege escalation prevention (forces `ANALYST`, rejects `role` submissions with 422)
- Bcrypt password hashing verification
- Authentication lifecycle (login, me, token expiration)
- Protected endpoint rejection of missing/invalid tokens (including `POST /api/predict`)
- Customer CRUD operations & cascade behavior
- Prediction persistence & history pagination
- Aggregated dashboard & retention metrics

### Frontend Tests (25 passed):
```powershell
cd frontend
npm test
```
Verifies:
- Live FastAPI integration
- Phase 5 auth, customer, prediction, and analytics APIs
- Dynamic ephemeral test session authentication
- Client-side input range and categorical validations
- Runtime prediction response contract validation

---

## 9. API Reference Overview

### Public Endpoints:
- `GET /health` — Check backend operational health and ML model status.
- `GET /api/model-info` — Exposes trained model metrics and hyperparameter metadata.
- `GET /api/model/feature-importance` — Exposes top 10 global predictive churn drivers.
- `POST /api/auth/register` — Public registration (strictly creates `ANALYST` accounts; ignores/rejects client roles).
- `POST /api/auth/login` — Authenticate credentials and receive signed JWT access token.

### Protected Endpoints (Require Bearer Token):
- `POST /api/predict` — Submit 19 Telco customer features for inference; persists result to PostgreSQL (requires Bearer token to prevent unauthorized DB writes).
- `GET /api/auth/me` — Return current authenticated session identity and role.
- `POST /api/auth/users` *(ADMIN only)* — Provision user accounts with explicit roles.
- `GET /api/customers` — Paginated list of customers with search filtering.
- `GET /api/customers/{customer_id}` — Detailed customer profile with latest risk assessment.
- `POST /api/customers` — Create new customer record.
- `PUT /api/customers/{customer_id}` — Update customer details.
- `DELETE /api/customers/{customer_id}` — Remove customer and associated records.
- `GET /api/predictions` — Paginated audit log of historical predictions (sorted newest first).
- `GET /api/predictions/{id}` — Single prediction assessment details.
- `GET /api/customers/{customer_id}/predictions` — Prediction timeline for a specific customer.
- `GET /api/analytics/dashboard` — Live portfolio aggregates, risk distribution, and contract breakdown.
- `GET /api/analytics/overview` — Detailed retention metrics, revenue at risk, and tenure cohort curves.

---

## 10. Security Implementation & Known Limitations

### Security Controls:
- **Role Enforcement:** Public registration cannot self-assign `ADMIN` privileges; client-provided `role` fields are rejected with 422, and the server enforces `role="ANALYST"`.
- **Password Hashing:** Passwords are never stored in plaintext; hashed with `bcrypt` (12 rounds).
- **JWT Protection:** Signed with HMAC-SHA256, expiration enforced, and validated on every protected request.
- **Fail-Closed Database Gate:** Hard fail-closed check on connection URL and live connection (`SELECT current_database()`) ensuring operations never touch `knowrisk`.
- **Parameterized SQL:** All queries are parameterized through SQLAlchemy ORM, preventing SQL injection.
- **CORS Protection:** Whitelist restricted to configured frontend origins.
- **Sanitized Errors:** Exception tracebacks and credentials are sanitized and never returned in API responses.

### Known Limitations:
- **Client-Side Token Storage:** The JWT access token is stored in browser `localStorage` for session persistence. In high-security enterprise deployments, storing tokens in `localStorage` carries potential XSS risk compared to HttpOnly, SameSite cookies.
- **Stateless Logout:** Logout is currently a client-side session clearance. Because JWTs are stateless, tokens remain valid until their expiration timestamp unless an active server-side blocklist/revocation store is added.
- **Rate Limiting:** IP and endpoint rate limiting (e.g., against brute-force login attempts) is not yet enabled and should be configured via a reverse proxy (e.g., NGINX) or FastAPI rate limiting middleware before public deployment.
- **HTTPS Enforcement:** Development is conducted over plain HTTP on localhost. Production deployment must terminate TLS/HTTPS.
