-- ============================================================
-- EmpTrack - Employee Management System
-- MySQL 8 Database Schema
-- Database: emptrack_db
-- ============================================================

CREATE DATABASE IF NOT EXISTS emptrack_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE emptrack_db;

-- Create indexes only when they do not already exist so this schema can be
-- safely rerun against an existing database.
DROP PROCEDURE IF EXISTS create_index_if_missing;

DELIMITER //
CREATE PROCEDURE create_index_if_missing(
    IN table_name_arg VARCHAR(64),
    IN index_name_arg VARCHAR(64),
    IN columns_arg VARCHAR(255)
)
BEGIN
    DECLARE index_count INT;

    SELECT COUNT(*)
    INTO index_count
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = table_name_arg
      AND index_name = index_name_arg;

    IF index_count = 0 THEN
        SET @create_index_sql = CONCAT(
            'CREATE INDEX `', index_name_arg,
            '` ON `', table_name_arg,
            '` (', columns_arg, ')'
        );
        PREPARE create_index_statement FROM @create_index_sql;
        EXECUTE create_index_statement;
        DEALLOCATE PREPARE create_index_statement;
    END IF;
END //
DELIMITER ;

-- ------------------------------------------------------------
-- Table 1: departments
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
    id              BIGINT       NOT NULL AUTO_INCREMENT,
    department_name VARCHAR(100) NOT NULL,
    description     VARCHAR(500) NULL,
    created_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT pk_departments PRIMARY KEY (id),
    CONSTRAINT uk_departments_name UNIQUE (department_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- Table 2: employees
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
    id                BIGINT         NOT NULL AUTO_INCREMENT,
    employee_code     VARCHAR(20)    NOT NULL,
    first_name        VARCHAR(60)    NOT NULL,
    last_name         VARCHAR(60)    NOT NULL,
    email             VARCHAR(150)   NOT NULL,
    phone_number      VARCHAR(15)    NOT NULL,
    gender            VARCHAR(20)    NULL,
    department_id     BIGINT         NOT NULL,
    designation       VARCHAR(100)   NOT NULL,
    salary            DECIMAL(12, 2) NOT NULL,
    joining_date      DATE           NOT NULL,
    employment_status VARCHAR(20)    NOT NULL DEFAULT 'ACTIVE',
    address           VARCHAR(500)   NULL,
    created_at        DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at        DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT pk_employees PRIMARY KEY (id),
    CONSTRAINT uk_employees_code UNIQUE (employee_code),
    CONSTRAINT uk_employees_email UNIQUE (email),
    CONSTRAINT fk_employees_department FOREIGN KEY (department_id)
        REFERENCES departments (id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_employees_salary_positive CHECK (salary > 0),
    CONSTRAINT chk_employees_status CHECK (employment_status IN ('ACTIVE', 'INACTIVE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CALL create_index_if_missing('employees', 'idx_employees_department', 'department_id');
CALL create_index_if_missing('employees', 'idx_employees_status', 'employment_status');
CALL create_index_if_missing('employees', 'idx_employees_joining_date', 'joining_date');
CALL create_index_if_missing('employees', 'idx_employees_salary', 'salary');
CALL create_index_if_missing('employees', 'idx_employees_name', 'first_name, last_name');

-- ------------------------------------------------------------
-- Table 3: users
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    email         VARCHAR(150) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL,
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    employee_id   BIGINT       NULL,
    created_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at    DATETIME(6)  NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT uk_users_employee UNIQUE (employee_id),
    CONSTRAINT fk_users_employee FOREIGN KEY (employee_id)
        REFERENCES employees (id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT chk_users_role CHECK (role IN ('ADMIN', 'EMPLOYEE'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CALL create_index_if_missing('users', 'idx_users_role', 'role');
CALL create_index_if_missing('users', 'idx_users_enabled', 'enabled');

-- ------------------------------------------------------------
-- Helper Table: employee_code_sequence
-- Ensures unique, monotonically increasing EMP001, EMP002...
-- codes even after deletions and under concurrent inserts.
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS employee_code_sequence (
    id       BIGINT NOT NULL,
    next_val BIGINT NOT NULL,
    CONSTRAINT pk_employee_code_sequence PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO employee_code_sequence (id, next_val)
SELECT 1, 1
WHERE NOT EXISTS (SELECT 1 FROM employee_code_sequence WHERE id = 1);

DROP PROCEDURE IF EXISTS create_index_if_missing;
