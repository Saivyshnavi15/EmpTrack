# EmpTrack Technical Interview Guide

Simple, clear explanations prepared for final-year B.Tech Computer Science placements and technical interviews.

---

## Project Introductions

### 30-Second Introduction
> "I built **EmpTrack**, a full-stack Employee Management System using **React**, **Spring Boot 3**, **Spring Security**, **JWT**, and **MySQL**. It supports two roles—Admin and Employee—with strict role-based access control. Admins can manage employees, departments, login accounts, and analyze INR salaries with interactive charts, while employees get a private self-service portal. For security, JWT tokens are stored in **HttpOnly cookies** with **CSRF protection** and **BCrypt** password hashing."

### 1-Minute Explanation
> "EmpTrack solves the problem of managing employee records and salary data securely in a growing company. On the frontend, I used **React with Vite**, **Axios**, **React Router DOM**, **Context API**, and **Recharts** to build a responsive HR dashboard. On the backend, I implemented a clean layered architecture in **Spring Boot 3**—Controllers, Services, Repositories, Entities, DTOs, and a Global Exception Handler. All data is persisted in normalized **MySQL 8** tables (`departments`, `employees`, `users`). Authentication uses **Spring Security** with stateless **JWT tokens stored in HttpOnly cookies** so JavaScript cannot steal them, paired with **CSRF tokens** and **BCrypt** hashing. I also wrote **JUnit 5**, **Mockito**, **MockMvc**, and JPA repository integration tests to verify business logic and security rules."

### 2-Minute Explanation
> Walk through:
> 1. **Problem**: Manual spreadsheets or insecure CRUD apps fail at role isolation, salary aggregation, and concurrent ID generation.
> 2. **Architecture**: React frontend (`:5174`) → Axios (`withCredentials: true`, `X-XSRF-TOKEN`) → Spring Boot REST API (`:8081`) → MySQL (`emptrack_db`).
> 3. **Security**: Single shared login page detects role automatically from DB. Passwords hashed with BCrypt(12). JWT sent inside an `HttpOnly` cookie, validated by `JwtAuthenticationFilter`, which also checks if the account is enabled in DB.
> 4. **Features**: Admin CRUD with unique `EMP001` generation using pessimistic locking, combined backend search/filter/sort/pagination via JPA Specifications, CSV export, safe department deletion checks, BigDecimal SQL payroll aggregations, and isolated employee self-service (`/api/profile/me*`).
> 5. **Testing**: Unit tests with Mockito, security & RBAC tests with MockMvc, and JPA integration tests with H2.

---

## Core Concepts Explained Simply

- **Why React?** Component reusability, fast SPA navigation via React Router, clean state management with Hooks/Context, and rich chart integration with Recharts.
- **Why Spring Boot?** Production-ready Java framework with auto-configuration, Spring Security, Spring Data JPA, Bean Validation, and embedded Tomcat.
- **Why MySQL?** Strong ACID transactions, relational foreign keys (`departments → employees → users`), constraints, indexes, and reliable SQL aggregation (`SUM`, `AVG`, `MAX`, `MIN`, `GROUP BY`).
- **How Frontend Connects to Backend?** Axios calls `/api/*` with `withCredentials: true`. Spring Boot enables CORS for `http://localhost:5174` and exchanges JSON DTOs.
- **How JWT in HttpOnly Cookie Works?** On login, Spring Boot signs a JWT and returns it via `Set-Cookie: EMPTRACK_TOKEN=...; HttpOnly; SameSite=Lax`. The browser automatically sends it on subsequent requests, and malicious JS (`document.cookie`) cannot read it.
- **How CSRF Protection Works?** Because browsers auto-attach cookies, Spring Security also issues a readable `XSRF-TOKEN` cookie. Axios copies it into the `X-XSRF-TOKEN` header on `POST/PUT/PATCH/DELETE` requests. A third-party attacker site cannot read that cookie or set the header.
- **How Salary Statistics Are Calculated?** Using `BigDecimal` (no float precision bugs) and active-only JPQL queries (`COUNT`, `SUM`, `AVG`, `MAX`, `MIN`, `GROUP BY`). Estimated annual expenditure = monthly total × 12.
- **OOP Concepts Used:**
  - *Encapsulation*: Private entity/DTO fields with getters/setters & validation.
  - *Abstraction*: JPA repository interfaces & Spring Security `UserDetailsService`.
  - *Inheritance*: Extending `OncePerRequestFilter`, `RuntimeException`, `JpaRepository`.
  - *Polymorphism*: Custom `UserDetails`, `Specification<Employee>` lambdas, exception handler dispatch.

---

## 30 Technical Interview Questions & Answers

1. **What is the difference between Authentication and Authorization?**
   Authentication verifies *who* you are (email + password login). Authorization verifies *what* you are allowed to do (e.g., `ADMIN` can delete employees; `EMPLOYEE` cannot).

2. **Why did you store the JWT in an HttpOnly cookie instead of localStorage?**
   `localStorage` is readable by any JavaScript running on the page, making tokens vulnerable to XSS attacks. An `HttpOnly` cookie cannot be read by JavaScript.

3. **If HttpOnly cookies prevent XSS theft, what new risk do they introduce?**
   CSRF (Cross-Site Request Forgery), because browsers attach cookies automatically. I mitigated this with Spring Security's `CookieCsrfTokenRepository` and the `X-XSRF-TOKEN` header.

4. **Why do you use DTOs instead of returning JPA Entities directly?**
   DTOs hide internal fields (like `passwordHash`), prevent infinite JSON recursion on bidirectional relationships (`Employee ↔ Department`), and let API contracts evolve independently of DB tables.

5. **How does BCrypt protect passwords?**
   BCrypt is a one-way adaptive hashing algorithm that automatically generates a unique random salt per password and runs slowly (work factor 12) to resist brute-force attacks.

6. **How do you prevent an employee from viewing another employee's salary via Postman?**
   Admin endpoints (`/api/employees/**`, `/api/salaries/**`) require `hasRole("ADMIN")`. Self-service endpoints (`/api/profile/me*`) take *no* employee ID parameter—they read the user directly from the authenticated `SecurityContext`.

7. **How do you guarantee unique employee codes (`EMP001`, `EMP002`) after deletions and concurrent requests?**
   I use a dedicated `employee_code_sequence` table locked with `LockModeType.PESSIMISTIC_WRITE` inside `@Transactional`, plus a loop checking `existsByEmployeeCode`.

8. **Why use `BigDecimal` instead of `double` for salaries?**
   Binary floating-point (`double`/`float`) introduces rounding errors like `0.1 + 0.2 = 0.30000000000000004`. `BigDecimal` provides exact base-10 arithmetic with explicit rounding modes (`HALF_UP`).

9. **What happens when an Admin tries to delete a department that still has employees?**
   The service checks `employeeRepository.countByDepartmentId(id)`. If `> 0`, it throws a `BusinessException` (`400 Bad Request`). The database also enforces `ON DELETE RESTRICT` on the foreign key.

10. **What happens when an Admin deletes an employee who has a login account?**
    The linked `User` row is deleted safely in the same transaction via JPA cascade/orphan removal and the DB foreign key `ON DELETE CASCADE`, leaving no orphaned accounts.

11. **What happens if an Admin deactivates an already logged-in employee's account?**
    `JwtAuthenticationFilter` loads `CustomUserDetails` from the DB on every request and checks `userDetails.isEnabled()`. Deactivated accounts are rejected immediately even before the JWT expires.

12. **What is `@Transactional` and why is it important?**
    It executes a method inside a database transaction: either all DB changes commit together or all roll back on runtime error. For example, updating an employee's email and their linked login email always succeeds or fails atomically.

13. **Explain the difference between `@OneToMany`, `@ManyToOne`, and `@OneToOne` in EmpTrack.**
    One `Department` has many `Employees` (`@OneToMany` / `@ManyToOne`). One `Employee` has at most one `User` login account (`@OneToOne`).

14. **How did you implement combined search, filter, sort, and pagination?**
    Using Spring Data JPA `JpaSpecificationExecutor` (`EmployeeSpecification`) combined with `Pageable` (`PageRequest.of(page, size, sort)`).

15. **What is the N+1 query problem and how did you avoid it?**
    Fetching N employees and then issuing N extra SQL queries for each employee's department/user is the N+1 problem. I avoided it using `@EntityGraph(attributePaths = {"department", "userAccount"})` and `root.fetch(...)` in `EmployeeSpecification`.

16. **How does Global Exception Handling work in Spring Boot?**
    `@RestControllerAdvice` (`GlobalExceptionHandler`) intercepts exceptions thrown anywhere in controllers/services and converts them into standardized JSON `ErrorResponse` objects with proper HTTP status codes.

17. **Which HTTP status codes does EmpTrack use?**
    `200 OK`, `201 Created`, `400 Bad Request` (validation/business rules), `401 Unauthorized` (missing/invalid credentials), `403 Forbidden` (insufficient role or disabled account), `404 Not Found`, `409 Conflict` (duplicate email/department), `500 Internal Server Error`.

18. **Why is `spring.jpa.open-in-view=false` considered good practice?**
    It prevents Hibernate from holding database connections open during view/JSON serialization, avoiding connection pool exhaustion and hidden lazy-loading bugs.

19. **What is the difference between `PUT` and `PATCH`?**
    `PUT` replaces/updates a full resource (like `PUT /api/employees/{id}`). `PATCH` performs a partial update (like `PATCH /api/admin/users/{id}/status` to flip `enabled`).

20. **How does Bean Validation work?**
    Annotations like `@NotBlank`, `@Email`, `@Pattern`, `@DecimalMin`, and `@PastOrPresent` on DTO fields are triggered by `@Valid` in controllers; failures throw `MethodArgumentNotValidException` mapped to field-level error messages.

21. **Why do you validate on both frontend and backend?**
    Frontend validation gives instant UX feedback. Backend validation is mandatory for security because attackers can bypass the browser using curl or Postman.

22. **How does Axios Interceptor help in EmpTrack?**
    The request interceptor automatically reads the `XSRF-TOKEN` cookie and attaches `X-XSRF-TOKEN` to mutating requests. The response interceptor catches `401` errors and triggers a clean session-expired logout.

23. **How does `useDebounce` improve the search bar?**
    Instead of firing an API call on every single keystroke, it waits 350ms after the user stops typing—reducing backend load dramatically.

24. **How does React Context API manage authentication?**
    `AuthContext` calls `GET /api/auth/me` when the app loads, stores the current user in React memory (not `localStorage`), and exposes `login`, `logout`, `isAdmin`, and `isEmployee` to any component.

25. **How does CSV formula injection happen and how did you prevent it?**
    If a user enters a name starting with `=`, `+`, `-`, or `@`, Excel can execute it as a formula. `CsvExportUtil` prefixes such values with a single quote (`'`).

26. **What is the difference between unit tests and integration tests in your project?**
    Mockito tests (`EmployeeServiceTest`, `DepartmentServiceTest`, `SalaryServiceTest`) test isolated service logic with mocked repositories. Integration tests (`AuthControllerSecurityTest`, `EmployeeRepositoryIntegrationTest`) boot Spring/JPA/H2 to verify real SQL queries, filters, cookies, and RBAC rules.

27. **Why do you use constructor injection instead of `@Autowired` field injection?**
    Constructor injection makes dependencies `final`/immutable, guarantees valid object creation, and simplifies passing mocks in unit tests without reflection.

28. **How do you keep secrets out of GitHub?**
    All passwords and `JWT_SECRET` are loaded from environment variables in `application.properties`. `.env` is ignored in `.gitignore`, and only `.env.example` with placeholders is committed.

29. **What important SQL queries power EmpTrack?**
    - Total active payroll: `SELECT COALESCE(SUM(salary), 0) FROM employees WHERE employment_status = 'ACTIVE';`
    - Department average: `SELECT d.department_name, AVG(e.salary) FROM departments d LEFT JOIN employees e ON e.department_id = d.id AND e.employment_status = 'ACTIVE' GROUP BY d.id, d.department_name;`
    - Monthly joining trend: `SELECT YEAR(joining_date), MONTH(joining_date), COUNT(*) FROM employees GROUP BY YEAR(joining_date), MONTH(joining_date) ORDER BY 1, 2;`

30. **What future enhancements would you add to EmpTrack?**
    Attendance tracking, leave request approval workflow, PDF payslip generation, refresh token rotation, email onboarding notifications, and audit logging.
