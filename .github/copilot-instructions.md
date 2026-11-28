# Project Architecture & Guardrails
- Workspace root has two folders: `/backend` (Spring Boot) and `/frontend` (React Vite).
- Backend: Java 25 (LTS), Spring Boot, Spring Data JPA, PostgreSQL, Lombok.
- Frontend: React, TypeScript, Vite, Tailwind CSS, Recharts, Axios, Lucide React.
- Package base: `com.expensetracker` with subpackages `config`, `controller`, `dto`, `entity`, `repository`, `service`.
- Money Rule: ALWAYS use `BigDecimal` in Java and `DECIMAL(12,2)` in SQL. Never use `double` or `float`.
- Keep controllers thin; place calculations and monthly summaries in `@Service` classes.
- Use Java `record` types for all request and response DTOs.
- Configure global CORS for `http://localhost:5173`.
- Backend server runs on `http://localhost:8081`.