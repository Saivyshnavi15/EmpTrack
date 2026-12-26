# EmpTrack System Architecture

## 1. High-Level Architecture

EmpTrack follows a classic **3-tier, layered monolithic architecture** designed for clarity, security, and easy deployment without unnecessary microservices overhead.

```mermaid
flowchart LR
    Browser["React 18 + Vite UI (Port 5174)"]
    Axios["Axios Client (withCredentials + X-XSRF-TOKEN)"]
    Filter["Spring Security Filter Chain (CORS, CSRF, JWT Cookie Filter)"]
    Ctrl["REST Controllers (/api/*)"]
    Svc["Service Layer (@Transactional, Business Rules)"]
    Repo["Spring Data JPA Repositories"]
    DB[("MySQL 8 (emptrack_db)")]

    Browser --> Axios --> Filter --> Ctrl --> Svc --> Repo --> DB
```

## 2. Database ER Diagram

```mermaid
erDiagram
    DEPARTMENTS ||--o{ EMPLOYEES : "has many"
    EMPLOYEES ||--o| USERS : "has optional login"

    DEPARTMENTS {
        BIGINT id PK
        VARCHAR department_name UK
        VARCHAR description
        DATETIME created_at
        DATETIME updated_at
    }

    EMPLOYEES {
        BIGINT id PK
        VARCHAR employee_code UK
        VARCHAR first_name
        VARCHAR last_name
        VARCHAR email UK
        VARCHAR phone_number
        VARCHAR gender
        BIGINT department_id FK
        VARCHAR designation
        DECIMAL salary
        DATE joining_date
        VARCHAR employment_status
        VARCHAR address
        DATETIME created_at
        DATETIME updated_at
    }

    USERS {
        BIGINT id PK
        VARCHAR email UK
        VARCHAR password_hash
        VARCHAR role
        BOOLEAN enabled
        BIGINT employee_id FK
        DATETIME created_at
        DATETIME updated_at
    }

    EMPLOYEE_CODE_SEQUENCE {
        BIGINT id PK
        BIGINT next_val
    }
```

## 3. Authentication & Security Flow

```mermaid
sequenceDiagram
    participant U as React Frontend
    participant S as Spring Security
    participant A as AuthController / AuthService
    participant D as MySQL

    U->>S: GET /api/auth/csrf
    S-->>U: 200 OK + Set-Cookie: XSRF-TOKEN (JS readable)
    U->>A: POST /api/auth/login (email, password, X-XSRF-TOKEN)
    A->>D: Load User by email, verify BCrypt hash & enabled flag
    D-->>A: User + Role + linked Employee
    A-->>U: 200 OK + Set-Cookie: EMPTRACK_TOKEN (HttpOnly, SameSite=Lax)
    U->>S: GET /api/employees (sends EMPTRACK_TOKEN cookie)
    S->>S: JwtAuthenticationFilter validates signature, expiry & enabled flag
    S-->>U: 200 OK (ADMIN) or 403 Forbidden (EMPLOYEE)
```

## 4. Unique Employee Code Generation

Deleting an employee or creating two employees simultaneously can cause duplicate codes with naive `COUNT(*) + 1` logic. EmpTrack prevents this using a dedicated `employee_code_sequence` row locked with `LockModeType.PESSIMISTIC_WRITE` inside a `@Transactional` method, plus an `existsByEmployeeCode` loop guard.

## 5. Key Design Decisions

| Decision | Reason |
| --- | --- |
| **HttpOnly Cookie JWT** | Prevents XSS scripts from stealing authentication tokens from `localStorage`. |
| **CookieCsrfTokenRepository + `SpaCsrfTokenRequestHandler`** | Protects cookie-authenticated state-changing endpoints against CSRF attacks. |
| **DTO Pattern** | Prevents infinite JSON recursion across bidirectional JPA relationships and guarantees `passwordHash` is never serialized. |
| **BigDecimal for Salary** | Eliminates floating-point rounding errors in financial calculations. |
| **JpaSpecificationExecutor** | Allows dynamic combinations of search, department filter, status filter, sorting, and pagination in one SQL query. |
| **Separate Self-Service APIs** | `/api/profile/me*` always resolves identity from the verified Spring Security principal so employees can never view or edit another employee's record. |
