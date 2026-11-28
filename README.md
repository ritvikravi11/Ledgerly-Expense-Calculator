# Ledgerly — Personal Expense Tracker

Ledgerly is a full-stack personal finance app for recording income and expenses, organizing transactions by category, and reviewing monthly spending.

## Features

- JWT-based registration and login with per-user transaction and category data
- Create, filter, and delete transactions
- Monthly income, expense, balance, and category summaries
- Responsive dashboard with an expense breakdown chart

## Tech stack

- **Backend:** Java 25 (LTS), Spring Boot, Spring Data JPA, PostgreSQL, Spring Security, JWT
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Axios, Recharts, Lucide React
- **Testing:** JUnit, Spring Boot Test, H2 in-memory database

## Architecture

```text
backend/
  src/main/java/com/expensetracker/
    config/       Security, CORS, and application configuration
    controller/   REST API endpoints
    dto/          Request and response records
    entity/       JPA entities and enums
    repository/   Spring Data repositories and queries
    security/     JWT service and authentication filter
    service/      Authentication, transaction, category, and analytics logic
  src/test/       Unit and application context tests using H2

frontend/
  src/
    api/          Shared Axios client with JWT handling
    components/   Authentication, transaction, and chart UI
    lib/          Authentication storage helpers
    App.tsx       Protected dashboard and application shell
```

The frontend calls the backend at `http://localhost:8081/api` by default; set `VITE_API_URL` in the frontend environment to use a deployed API. The API applies JWT authentication to `/api/**` other than `/api/auth/**`; user-owned records are scoped to the authenticated account.

## Local setup

### Prerequisites

- Java 25 (LTS)
- Node.js 20.19+ or 22.12+
- PostgreSQL

### 1. Create the database

Start PostgreSQL and create the application database:

```sql
CREATE DATABASE expense_tracker;
```

The backend connects as the `postgres` user. Set the database password and a Base64-encoded JWT signing key of at least 32 bytes in the same terminal used to start the backend.

PowerShell example:

```powershell
$securePassword = Read-Host "PostgreSQL password" -AsSecureString
$env:DB_PASSWORD = (New-Object System.Net.NetworkCredential("", $securePassword)).Password

$keyBytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($keyBytes)
$env:JWT_SECRET = [Convert]::ToBase64String($keyBytes)
$rng.Dispose()
```

`backend/.env.example` lists the required variables for reference. Spring Boot does not load `.env` files automatically; supply the variables through your shell or IDE launch configuration. Do not commit credentials.

### 2. Start the backend

From the workspace root:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The API starts on `http://localhost:8081` by default. Configure `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `PORT`, `JWT_SECRET`, and `FRONTEND_URL` in the backend environment for deployment. `FRONTEND_URL` accepts a comma-separated list of allowed origins; its local default is `http://localhost:5173`. The backend can be built with `backend/Dockerfile`.

### 3. Start the frontend

In another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` and register an account to begin using the dashboard.

## Validation

Run backend tests from `backend/`; they use an isolated H2 in-memory database and do not require local PostgreSQL:

```powershell
.\mvnw.cmd test
```

Run frontend checks from `frontend/`:

```powershell
npm run lint
npm run build
```
