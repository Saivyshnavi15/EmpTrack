# EmpTrack Testing Report

Honest report of all automated checks actually executed during development on Windows (Java 23 targeting release 17, Node.js v26.13.1, npm 11.20.0, MySQL 8.0.46).

---

## 1. Backend Automated Tests (`mvn -o test`)

**Result: PASSED — 20 tests run, 0 failures, 0 errors, 0 skipped**

| Test Suite | Tests Run | Status | Verified Scenarios |
| --- | :---: | :---: | --- |
| `EmployeeServiceTest` (Mockito) | 6 | PASS | Auto-generated unique `EMP00x` codes, skipping existing codes after deletions, duplicate email `409` rejection, login account password requirement, email sync with linked `User` account, delete not-found `404` |
| `DepartmentServiceTest` (Mockito) | 4 | PASS | Create department, duplicate name `409` rejection, delete blocked when employees assigned (`400`), delete succeeds when empty |
| `SalaryServiceTest` (Mockito) | 2 | PASS | `BigDecimal` active-only totals, annual expenditure (`× 12`), avg/max/min, 5 distribution buckets, empty database null-safety |
| `AuthControllerSecurityTest` (Spring Boot + MockMvc) | 6 | PASS | Unauthenticated `401`, invalid credentials `401`, disabled account `403`, login sets **HttpOnly** `EMPTRACK_TOKEN` cookie without exposing `passwordHash`, `EMPLOYEE` blocked (`403`) from admin & other employee endpoints, self-service `/api/profile/me*` & phone update, change password + re-login with new password |
| `EmployeeRepositoryIntegrationTest` (`@DataJpaTest` / H2 MySQL mode) | 2 | PASS | Combined full-name search + department + status + salary sort via `EmployeeSpecification`, active-only `SUM`, department `GROUP BY` aggregates, monthly joining trends, cascade delete of linked `User` account |

### Bug Found & Fixed During Testing
- **`EmployeeRepositoryIntegrationTest.deletingEmployeeCascadesLinkedUserAccount`**: Initial run threw `TransientObjectException` because the saved `User` remained in the same Hibernate persistence context referencing the deleted `Employee` without a flush/clear. Fixed by flushing and clearing `TestEntityManager` between seed and delete to accurately simulate a real HTTP transaction boundary. Re-ran full suite: **20/20 passed**.

---

## 2. Frontend Build & Lint Checks

| Command | Result | Details |
| --- | :---: | --- |
| `npm install` | PASS | 318 packages installed cleanly |
| `npm run lint` | PASS | **0 errors**, 1 minor Fast Refresh warning (`useAuth` export in `AuthContext.jsx`) |
| `npm run build` | PASS | Production Vite bundle built cleanly in `3.69s` (`2096 modules transformed`) |

---

## 3. Environment Checks & Unverified Live Items

| Item | Status | Notes |
| --- | :---: | --- |
| MySQL `MySQL80` Windows Service | VERIFIED (Running) | Confirmed `MySQL80` service is running locally |
| Live MySQL `emptrack_db` schema & seed execution | UNVERIFIED (Password Required) | `mysql -u root` returned `ERROR 1045: Access denied (using password: NO)`. Provide your local `DB_PASSWORD`, `JWT_SECRET`, `DEMO_ADMIN_PASSWORD`, and `DEMO_EMPLOYEE_PASSWORD` to run against live MySQL |
| Live interactive browser E2E walkthrough | UNVERIFIED (Blocked by MySQL Password) | Cannot launch backend against live MySQL `emptrack_db` without your local MySQL root password |
| Postman manual collection run | UNVERIFIED | Collection created at `postman/EmpTrack.postman_collection.json`; import and run against your live server on `http://localhost:8081` |

---

## 4. How to Complete Live E2E Verification Locally

1. Run `database/schema.sql` (and optionally `database/sample-data.sql`) in MySQL Workbench or PowerShell with your MySQL root password.
2. Set `DB_PASSWORD`, `JWT_SECRET`, `DEMO_ADMIN_PASSWORD`, and `DEMO_EMPLOYEE_PASSWORD` in PowerShell (see `README.md`).
3. Start backend (`mvn spring-boot:run` on port `8081`) and frontend (`npm run dev` on port `5174`).
4. Open `http://localhost:5174` and run through the 16-step admin/employee E2E checklist (login, add/edit/search/filter employee, verify dashboard & salary stats, create employee login, logout, login as employee, verify isolation, change password, re-login, restart & verify persistence).
