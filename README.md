# EmpTrack — Employee Management System

A full-stack, role-based **Employee Management System** built with **React (Vite + JavaScript)**, **Spring Boot 3 (Java 17+)**, **Spring Security + HttpOnly JWT Cookies + CSRF**, and **MySQL 8**.

Designed for resume showcases, campus placements, and technical interviews with clean layered architecture, real database analytics, and zero hardcoded secrets.

---

## Features

- **Unified Split-Screen Login**: Automatically identifies `ADMIN` or `EMPLOYEE` role from the verified backend account (no role dropdown, no public admin registration).
- **Enterprise-Style Security**:
  - BCrypt password hashing (strength 12)
  - JWT stored in **HttpOnly cookies** (`EMPTRACK_TOKEN`) — never in `localStorage`
  - CSRF protection (`XSRF-TOKEN` cookie + `X-XSRF-TOKEN` header)
  - Immediate rejection of disabled accounts even with active cookies
  - Strict backend RBAC & employee data isolation (`/api/profile/me*`)
- **Admin Portal**:
  - Live database-driven dashboard with 6 KPI cards, Donut chart, Bar chart, Line chart, and recent hires
  - Full Employee CRUD with auto-generated deletion-safe, concurrency-safe codes (`EMP001`, `EMP002`, ...)
  - Combined backend search (first/last/full name, EMP ID, email), department filter, status filter, multi-sort, pagination (5/10/20), and CSV export
  - Department management with headcount, average salary, team modal, and delete protection
  - Salary Analytics page with INR Indian number formatting (`₹1,20,000`), `BigDecimal` precision, and active-only SQL aggregates
  - Employee login account creation and activation/deactivation
- **Employee Self-Service Portal**:
  - Personal dashboard, profile view, editable 10-digit phone number, private salary summary, and change password with strength indicator.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite, JavaScript (ES6+), CSS3, Axios, React Router DOM, Context API, Lucide React, Recharts, React Toastify |
| **Backend** | Java 17+, Spring Boot 3.4.1, Spring Web, Spring Security 6, JJWT 0.12.6, Spring Data JPA, Hibernate, Bean Validation, Lombok, Springdoc OpenAPI |
| **Database** | MySQL 8 (`emptrack_db`) |
| **Testing** | JUnit 5, Mockito, Spring Boot Test, MockMvc, H2 (test profile), Postman |

---

## Folder Structure

```text
EmpTrack/
├── backend/                  # Spring Boot 3 REST API (Port 8081)
│   ├── src/main/java/com/emptrack/
│   │   ├── config/
│   │   ├── controller/
│   │   ├── dto/
│   │   ├── entity/
│   │   ├── exception/
│   │   ├── repository/
│   │   ├── security/
│   │   ├── service/
│   │   └── util/
│   ├── src/main/resources/
│   ├── src/test/
│   └── pom.xml
├── frontend/                 # React + Vite SPA (Port 5174)
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   └── package.json
├── database/
│   ├── schema.sql            # MySQL 8 schema & indexes
│   └── sample-data.sql       # Idempotent 6 departments & 20 Indian employees
├── docs/
│   ├── ARCHITECTURE.md
│   ├── API_DOCUMENTATION.md
│   ├── INTERVIEW_GUIDE.md
│   ├── PROJECT_EXPLANATION.md
│   └── TESTING_REPORT.md
├── postman/
│   └── EmpTrack.postman_collection.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Database Setup (MySQL 8)

Run the schema and optional sample-data scripts using MySQL Workbench or PowerShell:

```powershell
mysql -u root -p < "database\schema.sql"
mysql -u root -p < "database\sample-data.sql"
```

> Note: Spring Boot `DataInitializer` can also seed departments, 20 fictional employees, and demo login accounts automatically when `DEMO_ADMIN_PASSWORD` and `DEMO_EMPLOYEE_PASSWORD` are set. Duplicate rows are never created on restart.

---

## Environment Variable Configuration (Windows PowerShell)

Copy `.env.example` as reference and set variables in your PowerShell session before starting the backend:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/emptrack_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "YOUR_MYSQL_PASSWORD"

# Generate a strong Base64 JWT secret (run once):
$env:JWT_SECRET = [Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))

# Demo account passwords (never commit real passwords!)
$env:DEMO_ADMIN_PASSWORD = "ChooseAStrongAdminPassword@2026"
$env:DEMO_EMPLOYEE_PASSWORD = "ChooseAStrongEmpPassword@2026"

$env:COOKIE_SECURE = "false"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5174"
```

### Demo Account Emails

- **Admin**: `admin@emptrack.example` (uses `$env:DEMO_ADMIN_PASSWORD`)
- **Employee 1 (EMP001)**: `employee@emptrack.example` (uses `$env:DEMO_EMPLOYEE_PASSWORD`)
- **Employee 2 (EMP002)**: `priya.nair@emptrack.example` (uses `$env:DEMO_EMPLOYEE_PASSWORD`)

---

## Running Locally on Windows (VS Code / PowerShell)

### 1. Start the Backend (Port 8081)

```powershell
cd "EmpTrack\backend"
mvn spring-boot:run
# Or if Maven Wrapper is installed: .\mvnw.cmd spring-boot:run
```

- Backend API: `http://localhost:8081/api`
- Swagger UI: `http://localhost:8081/swagger-ui/index.html`

### 2. Start the Frontend (Port 5174)

Open a **second** PowerShell terminal:

```powershell
cd "EmpTrack\frontend"
copy .env.example .env
npm install
npm run dev
```

- Frontend URL: `http://localhost:5174`

---

## Testing

### Backend Tests (JUnit 5 + Mockito + MockMvc + H2 Integration Tests)

```powershell
cd "EmpTrack\backend"
mvn test
```

### Frontend Build & Lint

```powershell
cd "EmpTrack\frontend"
npm run lint
npm run build
```

### Postman

Import `postman/EmpTrack.postman_collection.json`. Call **1. Authentication → Get CSRF Token** first to populate `{{xsrfToken}}`, then fill in your local demo passwords in collection variables and run any request.

---

## Documentation Links

- [Architecture & ER Diagram](docs/ARCHITECTURE.md)
- [REST API Reference](docs/API_DOCUMENTATION.md)
- [Class & File Explanation](docs/PROJECT_EXPLANATION.md)
- [Interview Guide & 30 Q&As](docs/INTERVIEW_GUIDE.md)
- [Testing Report](docs/TESTING_REPORT.md)

---

## Troubleshooting

1. **MySQL Connection Refused**: Ensure the `MySQL80` Windows service is running (`Start-Service MySQL80` as Admin) and `DB_PASSWORD` matches your local root password.
2. **403 on Login/POST from Postman**: Call `GET /api/auth/csrf` first and send the `token` in the `X-XSRF-TOKEN` header along with cookies enabled.
3. **CORS Error**: Confirm frontend runs on `http://localhost:5174` (matching `CORS_ALLOWED_ORIGINS`).
4. **Demo Login Fails**: Ensure `DEMO_ADMIN_PASSWORD` / `DEMO_EMPLOYEE_PASSWORD` were set *before* the backend started so `DataInitializer` could create the BCrypt-hashed accounts.

---

## Future Enhancements

- Attendance & timesheet management
- Leave request & approval workflow
- Automated PDF payslip generation
- Audit logs for HR changes
- Email notifications for onboarding

backend

cd "D:\java project\Employee Managment System\EmpTrack\backend"

$env:JAVA_HOME = "C:\Program Files\Java\jdk-23"
$env:DB_URL = "jdbc:mysql://localhost:3306/emptrack_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "Sai@2005"

$env:JWT_SECRET = [Convert]::ToBase64String(
    (1..48 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 })
)

$env:DEMO_ADMIN_PASSWORD = "AdminPassword@123"
$env:DEMO_EMPLOYEE_PASSWORD = "EmployeePassword@123"

mvn spring-boot:run

frontend
cd "D:\java project\Employee Managment System\EmpTrack\frontend"
npm run dev