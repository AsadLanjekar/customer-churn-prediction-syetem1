# Contributing to RetentionAI (Customer Churn Prediction System)

Thank you for your interest in contributing to RetentionAI! This guide explains how to set up a local development environment, follow project conventions, run tests, and submit changes safely.

---

## Project Overview

RetentionAI is a full-stack customer churn prediction and retention management application built with:

- **Backend**: FastAPI, SQLAlchemy, Alembic, PostgreSQL, PyJWT, bcrypt, scikit-learn, and XGBoost (`backend/`, `alembic/`)
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS v4 (`frontend/`)

---

## Prerequisites

- **Python**: 3.10+ (with `venv` and `pip`)
- **Node.js**: 20+ and `npm`
- **PostgreSQL**: 14+ running locally with a `retentionai` database
- **Git**

---

## Development Environment Setup

### 1. Clone the Repository

```bash
git clone https://github.com/AsadLanjekar/customer-churn-prediction-syetem1.git
cd customer-churn-prediction-syetem1
```

### 2. Backend Setup

Create and activate a virtual environment, then install Python dependencies:

```bash
# Windows (PowerShell)
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Configure `backend/.env` from the example template:

```bash
cp backend/.env.example backend/.env
```

Update `backend/.env` with your local PostgreSQL credentials targeting the `retentionai` database and a secure `JWT_SECRET_KEY`. Never commit `.env` files.

Run database migrations:

```bash
python -m alembic upgrade head
```

### 3. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
```

Ensure `NEXT_PUBLIC_API_URL` in `frontend/.env.local` points to your local backend (default: `http://localhost:8000`).

---

## Branch Naming Conventions

Create a dedicated branch from `main` for every change:

- `feat/<short-description>` — New features or enhancements
- `fix/<short-description>` — Bug fixes
- `docs/<short-description>` — Documentation updates
- `test/<short-description>` — Test additions or improvements
- `refactor/<short-description>` — Code refactoring without behavior changes
- `chore/<short-description>` — Maintenance, tooling, or dependency updates

---

## Commit Message Conventions

Use clear, imperative commit messages following Conventional Commits:

```text
<type>: <concise summary>
```

Common types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.

Examples:
- `feat: add pagination filter to customer list endpoint`
- `fix: handle missing total charges validation in predict form`
- `docs: clarify dataset download steps in README`

---

## Reporting Issues

When opening a bug report, please include:

1. A clear, descriptive title and summary of the issue.
2. Steps to reproduce the behavior.
3. Expected behavior vs. actual behavior.
4. Relevant logs or error messages (with any secrets, tokens, or connection strings redacted).
5. Environment details (OS, Python version, Node.js version, PostgreSQL version).

---

## Requesting Features

When proposing a new feature or enhancement:

1. Describe the problem or use case it addresses.
2. Outline the proposed behavior or API/UI changes.
3. Note any impact on database schemas, ML pipeline contracts, or authentication.

---

## Pull Request Requirements

Before opening a pull request:

1. Keep changes focused and scoped to a single issue or feature.
2. Ensure no `.env` files, credentials, tokens, local databases, or personal data are staged.
3. Update documentation (`README.md`, `.env.example`) if you add or change configuration, endpoints, or setup steps.
4. Verify all backend and frontend checks pass locally.
5. Reference any related issue in the PR description and summarize how the changes were tested.

---

## Code Quality & Testing Requirements

### Backend

Run the backend test suite from the repository root (requires a running `retentionai` PostgreSQL database configured in `backend/.env`):

```bash
python -m pytest backend/tests -v
```

### Frontend

Run unit/integration tests, linting, and production build verification from `frontend/`:

```bash
cd frontend
npm test
npm run lint
npm run build
```

---

## Dataset and Model Artifact Guidelines

- **Datasets**: Do not commit raw CSV datasets (`*.csv` is git-ignored) or any real/personally identifiable customer data. The ML training pipeline uses the public IBM Telco Customer Churn dataset (`Telco-Customer-Churn.csv`), which contributors should download locally only when retraining.
- **Model Artifacts**: The pre-trained inference pipeline (`backend/artifacts/churn_pipeline.joblib`), schema (`backend/artifacts/feature_schema.json`), metadata (`backend/artifacts/model_metadata.json`), and evaluation plots (`backend/artifacts/evaluation/*.png`) are tracked so the application works out of the box. Do not replace or retrain tracked model artifacts in a PR unless the change specifically targets model updates and includes updated metadata and reproducibility verification (`python backend/test_reproducibility.py`).

---

## Security Vulnerability Reporting

Please **do not** open a public GitHub issue for security vulnerabilities, exposed credentials, or authentication bypasses.

Instead, report security concerns privately to the repository maintainer via GitHub Security Advisories (if enabled on the repository) or direct private contact, including:
- A description of the vulnerability and affected files/endpoints.
- Steps to reproduce or proof-of-concept details (without exploiting live data).
- Suggested remediation, if any.
