# EmpTrack Project Explanation (File & Class Guide)

This guide explains every major package, class, and frontend module in simple English so you can explain the entire codebase confidently in campus placements and technical interviews.

## Backend (`backend/src/main/java/com/emptrack/`)

### `config/`
- **`SecurityConfig`**: Configures Spring Security 6 with stateless sessions, CORS for `http://localhost:5174`, Cookie-based CSRF protection, BCrypt password hashing (`strength = 12`), role-based URL rules (`hasRole("ADMIN")`), and inserts `JwtAuthenticationFilter`.
- **`CorsConfig`**: Allows the React frontend origin with `allowCredentials(true)` so HttpOnly cookies and CSRF headers travel safely.
- **`OpenApiConfig`**: Configures Swagger / OpenAPI 3 documentation at `/swagger-ui/index.html`.
- **`DataInitializer`**: Runs automatically on startup (when `app.seed.enabled=true`). Creates the 6 default departments, 20 fictional Indian employees, syncs the employee code sequence, and creates demo `ADMIN`/`EMPLOYEE` accounts from environment variables only if absent (never duplicates rows).

### `entity/`
- **`Department`**: Maps to `departments` table with unique `department_name` and `@OneToMany` to `Employee`.
- **`Employee`**: Maps to `employees` table with unique `employee_code`, `email`, `BigDecimal salary`, `@ManyToOne` to `Department`, and `@OneToOne(mappedBy="employee", cascade=REMOVE)` to `User`.
- **`User`**: Maps to `users` table storing `email`, BCrypt `password_hash`, `role` (`ADMIN`/`EMPLOYEE`), `enabled`, and nullable unique FK `employee_id`.
- **`EmployeeCodeSequence`**: Stores the next numeric ID for thread-safe, deletion-safe `EMP001`, `EMP002` generation.
- **`Role`, `EmploymentStatus`, `Gender`**: Java enums ensuring only valid values enter the database.

### `repository/`
- **`EmployeeRepository`**: Extends `JpaRepository` and `JpaSpecificationExecutor` for dynamic search/filter queries. Holds JPQL aggregate queries (`SUM`, `AVG`, `MAX`, `MIN`, `GROUP BY`, `YEAR/MONTH` joining trends).
- **`DepartmentRepository`**: Handles department lookup, duplicate checks, and search.
- **`UserRepository`**: Finds users by email (case-insensitive) and checks employee links.
- **`EmployeeCodeSequenceRepository`**: Uses `@Lock(LockModeType.PESSIMISTIC_WRITE)` to prevent concurrent duplicate `EMP` codes.

### `security/`
- **`JwtService`**: Signs and validates HS256 JWT tokens using `JWT_SECRET`.
- **`CookieUtil`**: Creates and clears the `HttpOnly`, `SameSite`, `Secure` cookie (`EMPTRACK_TOKEN`).
- **`JwtAuthenticationFilter`**: Runs once per request, reads the JWT cookie, loads `CustomUserDetails` from DB, verifies the account is enabled, and sets the Spring `SecurityContext`.
- **`CustomUserDetails` / `CustomUserDetailsService`**: Bridges our `User` entity with Spring Security authentication.
- **`SpaCsrfTokenRequestHandler`**: Enables Axios to send `X-XSRF-TOKEN` smoothly with Spring Security 6.
- **`RestAuthenticationEntryPoint` / `RestAccessDeniedHandler`**: Return clean JSON `401` and `403` errors instead of HTML redirects.

### `service/`
- **`AuthService`**: Handles login authentication, JWT generation, current user mapping, and password changes.
- **`EmployeeService`**: Full CRUD, email synchronization with linked login accounts, deletion-safe unique code generation, specification filtering, pagination, and CSV export.
- **`DepartmentService`**: Department CRUD with headcount/avg salary enrichment and safe delete blocking when employees exist.
- **`DashboardService`**: Powers KPI cards, recent hires, donut/bar chart distributions, and monthly joining trends.
- **`SalaryService`**: Calculates active-only payroll statistics with `BigDecimal`, annual estimates (`× 12`), department breakdowns, and histogram buckets.
- **`UserService`**: Admin API to create employee login accounts and toggle account activation (blocks self-deactivation).
- **`ProfileService`**: Self-service endpoints using only the authenticated `CustomUserDetails` principal.

### `controller/`
- Thin REST controllers (`AuthController`, `EmployeeController`, `DepartmentController`, `DashboardController`, `SalaryController`, `ProfileController`, `UserController`) that validate input with `@Valid`, delegate logic to services, and return `ResponseEntity`.

### `exception/`
- **`GlobalExceptionHandler`**: `@RestControllerAdvice` translating validation errors, duplicate resources (`409`), missing records (`404`), business rule errors (`400`), bad credentials (`401`), disabled accounts (`403`), and unexpected errors (`500`) into a consistent JSON `ErrorResponse`.

### `util/`
- **`EmployeeMapper`**: Converts entities to DTOs safely (never exposes `passwordHash`).
- **`EmployeeSpecification`**: Dynamic JPA Criteria predicates combining search (first, last, full name, EMP ID, email), department, and status.
- **`CsvExportUtil`**: Generates UTF-8 BOM CSV files with spreadsheet formula-injection protection.

## Frontend (`frontend/src/`)

- **`services/api.js`**: Central Axios instance configured with `withCredentials: true`, automatic `X-XSRF-TOKEN` header attachment on mutating requests, and global `401` session expiration handling.
- **`context/AuthContext.jsx`**: Holds the authenticated user in React state (zero `localStorage` usage!). Checks `/api/auth/me` on mount.
- **`routes/ProtectedRoute.jsx`**: Redirects unauthenticated users to `/login` and prevents role cross-navigation.
- **`layouts/DashboardLayout.jsx`**: Shared responsive shell with collapsible dark navy sidebar, top bar with greeting/date, profile dropdown, and mobile drawer.
- **`pages/LoginPage.jsx`**: Split-screen login page with automatic role routing after authentication.
- **`pages/admin/*`**: Dashboard (Recharts donut/bar/line charts), Employee Directory (search/filter/sort/paginate/CSV), Add/Edit Employee form, Employee Detail (login account management), Departments (CRUD + employee modal), Salary Analytics, Admin Profile.
- **`pages/employee/*`**: Personal Dashboard, Profile (editable phone only), Private Salary Summary.
- **`pages/ChangePasswordPage.jsx`**: Shared password update page with real-time strength meter.
