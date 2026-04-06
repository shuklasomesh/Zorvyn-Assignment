# Zorvyn Finance — Data Processing & Access Control System

> **Backend Engineer Assignment** — Developed by **Somesh Shukla** for **Zorvyn**

A full-stack Finance Data Processing and Access Control system built with Java 17 / Spring Boot 3 on the backend and React + Tailwind CSS on the frontend, styled to match Zorvyn's dark, compliance-focused product aesthetic.

---

## Project Structure

```
zorvyn-finance/
├── backend/                          # Spring Boot 3.x Java application
│   ├── src/main/java/com/zorvyn/finance/
│   │   ├── config/                   # Security, OpenAPI config
│   │   ├── controller/               # REST controllers with @PreAuthorize
│   │   ├── dto/                      # Request/Response DTOs
│   │   │   ├── request/
│   │   │   └── response/
│   │   ├── entity/                   # JPA entities + enums
│   │   ├── exception/                # Global exception handler
│   │   ├── repository/               # Spring Data JPA repositories
│   │   ├── security/                 # JWT filter, token provider, UserDetails
│   │   ├── seed/                     # DataSeeder (seeds default users + records)
│   │   └── service/                  # Business logic services
│   ├── src/main/resources/
│   │   ├── application.properties    # PostgreSQL config
│   │   └── application-h2.properties # H2 in-memory fallback
│   └── pom.xml
└── frontend/                         # React 18 + Tailwind CSS
    ├── src/
    │   ├── components/
    │   │   ├── Layout/               # Sidebar, Layout
    │   │   └── UI/                   # StatCard, Modal, Pagination
    │   ├── context/                  # AuthContext (JWT state management)
    │   ├── pages/                    # Login, Dashboard, Records, Analytics, Users, AuditLogs, About
    │   └── services/                 # Axios API service layer
    ├── tailwind.config.js
    └── package.json
```

---

## Tech Stack

| Layer       | Technology                                     |
|-------------|------------------------------------------------|
| Backend     | Java 17, Spring Boot 3.2.5                     |
| Security    | Spring Security 6, JWT (jjwt 0.12.5)           |
| Persistence | Spring Data JPA, Hibernate, PostgreSQL          |
| Validation  | Jakarta Bean Validation                         |
| Docs        | SpringDoc OpenAPI / Swagger UI 2.5.0           |
| Frontend    | React 18, Vite, Tailwind CSS 3                  |
| Charts      | Recharts                                        |
| HTTP Client | Axios                                           |
| Dev DB      | H2 (in-memory fallback, no setup needed)        |

---

## Quick Start

### Backend — PostgreSQL (Production)

**Prerequisites:** Java 17+, Maven 3.9+, PostgreSQL 14+

```bash
# 1. Create the database
psql -U postgres -c "CREATE DATABASE zorvyn_finance;"

# 2. Update credentials in application.properties if needed
# spring.datasource.username=postgres
# spring.datasource.password=postgres

# 3. Run
cd backend
mvn spring-boot:run
```

### Backend — H2 In-Memory (No setup required)

```bash
cd backend
mvn spring-boot:run -Dspring.profiles.active=h2
```

> H2 Console available at: `http://localhost:8080/h2-console`
> JDBC URL: `jdbc:h2:mem:zorvyn_finance`, user: `sa`, password: _(empty)_

### Frontend

**Prerequisites:** Node.js 18+

```bash
cd frontend
npm install
npm run dev
# Opens at http://localhost:5173
```

---

## Default Credentials

| Role     | Username    | Password     | Permissions              |
|----------|-------------|--------------|--------------------------|
| Admin    | `zorvyn123` | `zorvyn1234` | Full system access       |
| Analyst  | `analyst`   | `password123`| View + Analytics         |
| Viewer   | `viewer`    | `password123`| Read-only access         |

> The `zorvyn123 / zorvyn1234` admin is the **primary default** seeded on first run.

---

## API Endpoints

All endpoints are documented in Swagger:
`http://localhost:8080/swagger-ui.html`

### Authentication — `/api/auth`

| Method | Endpoint          | Access  | Description             |
|--------|-------------------|---------|-------------------------|
| POST   | `/auth/login`     | Public  | Login and receive JWT   |
| POST   | `/auth/register`  | Public  | Register new user       |
| GET    | `/auth/me`        | Any     | Get current user info   |

### Financial Records — `/api/records`

| Method | Endpoint         | Access            | Description                       |
|--------|------------------|-------------------|-----------------------------------|
| POST   | `/records`       | ADMIN             | Create financial record           |
| GET    | `/records`       | ALL               | List records (filter + paginate)  |
| GET    | `/records/{id}`  | ALL               | Get record by ID                  |
| PUT    | `/records/{id}`  | ADMIN             | Update record                     |
| DELETE | `/records/{id}`  | ADMIN             | Soft-delete record                |

**Filter params:** `type`, `category`, `startDate`, `endDate`, `minAmount`, `maxAmount`, `page`, `size`, `sort`

### Dashboard — `/api/dashboard`

| Method | Endpoint                      | Access          | Description               |
|--------|-------------------------------|-----------------|---------------------------|
| GET    | `/dashboard/summary`          | ADMIN, ANALYST  | KPI totals                |
| GET    | `/dashboard/category-breakdown`| ADMIN, ANALYST | Per-category totals       |
| GET    | `/dashboard/monthly-trends`   | ADMIN, ANALYST  | Monthly income/expense    |
| GET    | `/dashboard/recent-activity`  | ALL             | Last 10 records           |

### User Management — `/api/users`

| Method | Endpoint               | Access  | Description               |
|--------|------------------------|---------|---------------------------|
| GET    | `/users`               | ADMIN   | List all users (paginated)|
| GET    | `/users/{id}`          | ADMIN   | Get user by ID            |
| PUT    | `/users/{id}/role`     | ADMIN   | Change user role          |
| PUT    | `/users/{id}/status`   | ADMIN   | Activate / deactivate     |
| DELETE | `/users/{id}`          | ADMIN   | Soft-deactivate user      |

### Audit Logs — `/api/audit-logs`

| Method | Endpoint                            | Access | Description            |
|--------|-------------------------------------|--------|------------------------|
| GET    | `/audit-logs`                       | ADMIN  | All logs (paginated)   |
| GET    | `/audit-logs/entity/{type}/{id}`    | ADMIN  | Logs for entity        |

---

## Access Control Design

```
Role         Permissions
─────────────────────────────────────────────────────
ROLE_ADMIN   Full CRUD on records, users, audit logs
ROLE_ANALYST Read records + dashboard summaries + analytics
ROLE_VIEWER  Read records + recent activity only
```

Enforcement is done via `@PreAuthorize` at the controller method level, backed by Spring Security's `EnableMethodSecurity`.

---

## Data Model

### User
- `id`, `username` (unique), `email` (unique), `passwordHash`, `fullName`
- `role`: `ROLE_ADMIN | ROLE_ANALYST | ROLE_VIEWER`
- `isActive`: boolean (soft disable without delete)
- `createdAt`, `updatedAt` (JPA auditing)

### FinancialRecord
- `id`, `amount` (BigDecimal, precision 19 scale 4), `type` (INCOME/EXPENSE)
- `category`, `description`, `recordDate`
- `createdBy` (FK → User), `isDeleted` (soft delete flag)
- `createdAt`, `updatedAt`

### AuditLog
- `id`, `userId`, `username`, `action` (CREATE/UPDATE/DELETE)
- `entityType`, `entityId`, `oldValue` (JSON), `newValue` (JSON)
- `timestamp`

---

## Frontend Pages

| Route          | Access          | Description                                  |
|----------------|-----------------|----------------------------------------------|
| `/login`       | Public          | JWT login with quick-fill credential buttons |
| `/dashboard`   | All             | KPI bento grid, charts, recent activity      |
| `/records`     | All (CRUD: Admin)| Paginated records table with filters + CRUD |
| `/analytics`   | Analyst, Admin  | Bar/area/pie charts for trends & categories  |
| `/users`       | Admin           | User list with role + status management      |
| `/audit-logs`  | Admin           | Immutable event log with expandable diffs    |
| `/about`       | All             | Project info, tech stack, credentials        |

---

## Design Decisions & Assumptions

1. **H2 fallback profile** — The project ships with `application-h2.properties` so evaluators can run it immediately without PostgreSQL. Activate via `-Dspring.profiles.active=h2`.

2. **Soft delete on records** — Records are never hard-deleted. The `isDeleted` flag preserves financial integrity and audit accuracy.

3. **BigDecimal for all currency** — `NUMERIC(19,4)` in PostgreSQL prevents floating-point errors.

4. **Role hierarchy**: ADMIN inherits all ANALYST + VIEWER permissions. Enforced both in Spring Security and in the frontend navigation guard.

5. **Seeded data** — On first run, the `DataSeeder` populates 3 users and ~80 realistic financial records spread over the last 12 months, enabling meaningful dashboard charts immediately.

6. **Audit logging** — Every CREATE/UPDATE/DELETE on `FinancialRecord` and `User` is persisted with the actor's username and before/after JSON snapshots.

7. **JWT expiry** — Default 24 hours (`86400000 ms`). Configurable via `jwt.expiration` in `application.properties`.

---

## Running Tests

```bash
cd backend
mvn test
```

---

*Developed by **Somesh Shukla** — Backend Engineer Assignment for **Zorvyn***
