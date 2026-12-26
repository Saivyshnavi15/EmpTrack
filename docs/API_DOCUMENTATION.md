# EmpTrack REST API Documentation

- **Base URL**: `http://localhost:8081/api`
- **Swagger UI**: `http://localhost:8081/swagger-ui/index.html`
- **OpenAPI JSON**: `http://localhost:8081/v3/api-docs`

## Authentication & CSRF

- Every authenticated request uses the `EMPTRACK_TOKEN` **HttpOnly cookie** automatically sent by the browser (`withCredentials: true`).
- State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) require the `X-XSRF-TOKEN` header matching the `XSRF-TOKEN` cookie obtained from `GET /api/auth/csrf`.

## Error Response Format

```json
{
  "timestamp": "2026-12-25T10:30:00",
  "status": 400,
  "error": "Validation Failed",
  "message": "Please correct the highlighted fields and try again.",
  "path": "/api/employees",
  "validationErrors": {
    "phoneNumber": "Phone number must contain exactly 10 digits"
  }
}
```

## Endpoints

### 1. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/auth/csrf` | Public | Returns CSRF token & sets `XSRF-TOKEN` cookie |
| `POST` | `/api/auth/login` | Public | Authenticates user, sets HttpOnly `EMPTRACK_TOKEN` cookie |
| `POST` | `/api/auth/logout` | Public | Clears `EMPTRACK_TOKEN` cookie |
| `GET` | `/api/auth/me` | Authenticated | Returns current user identity & role |
| `PUT` | `/api/auth/change-password` | Authenticated | Validates current password and updates BCrypt hash |

### 2. User Account Management (`/api/admin/users`) — ADMIN Only

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/users` | Lists all login accounts (without password hashes) |
| `POST` | `/api/admin/users` | Creates an `EMPLOYEE` login account for an employee |
| `PATCH` | `/api/admin/users/{id}/status` | Activates or deactivates a user login account |

### 3. Employee Management (`/api/employees`) — ADMIN Only

| Method | Endpoint | Query Params | Description |
| --- | --- | --- | --- |
| `POST` | `/api/employees` | — | Creates employee (auto-generates `EMP001`, optional login account) |
| `GET` | `/api/employees` | `search`, `departmentId`, `status`, `sortBy`, `sortDir`, `page`, `size` | Paginated, filtered, sorted directory |
| `GET` | `/api/employees/export` | `search`, `departmentId`, `status`, `sortBy`, `sortDir` | Downloads filtered CSV (`emptrack-employees.csv`) |
| `GET` | `/api/employees/{id}` | — | Returns full employee profile + login summary |
| `PUT` | `/api/employees/{id}` | — | Updates employee and syncs linked login email |
| `DELETE` | `/api/employees/{id}` | — | Deletes employee and cascades linked user account |

### 4. Department Management (`/api/departments`) — ADMIN Only

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/departments` | Creates a unique department |
| `GET` | `/api/departments?search=` | Lists departments with employee count & avg salary |
| `GET` | `/api/departments/{id}` | Returns department details with employee list |
| `PUT` | `/api/departments/{id}` | Updates department name & description |
| `DELETE` | `/api/departments/{id}` | Deletes empty department; returns `400` if employees exist |

### 5. Dashboard (`/api/dashboard`) — ADMIN Only

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/dashboard/statistics` | KPI totals, average, sum, highest, lowest salary |
| `GET` | `/api/dashboard/recent-employees?limit=5` | Most recently added employees |
| `GET` | `/api/dashboard/department-distribution` | Donut & bar chart dataset |
| `GET` | `/api/dashboard/joining-trends` | Monthly joining counts for line chart |

### 6. Salary Analytics (`/api/salaries`) — ADMIN Only

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/salaries/statistics` | Active payroll stats + distribution buckets |
| `GET` | `/api/salaries/department-wise` | Department-wise expenditure, avg, max, min |
| `GET` | `/api/salaries/employees?departmentId=` | Active employee salaries ordered high → low |

### 7. Employee Self-Service (`/api/profile`) — Authenticated

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/profile/me` | Returns authenticated user's own profile |
| `PUT` | `/api/profile/me/phone` | Updates authenticated employee's own 10-digit phone number |
| `GET` | `/api/profile/me/salary` | Returns authenticated employee's own monthly & annual salary |
