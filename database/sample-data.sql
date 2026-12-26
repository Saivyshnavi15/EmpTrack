-- ============================================================
-- EmpTrack - Development Sample Data (Idempotent)
-- NOTE: User login accounts with BCrypt-hashed passwords are
-- created by the Spring Boot DataInitializer using environment
-- variables (DEMO_ADMIN_PASSWORD, DEMO_EMPLOYEE_PASSWORD).
-- No plaintext passwords or secrets are stored in SQL files.
-- ============================================================

USE emptrack_db;

-- 1. Seed 6 Default Departments
INSERT IGNORE INTO departments (department_name, description) VALUES
    ('Human Resources', 'Talent acquisition, onboarding, employee relations, and workplace culture.'),
    ('Information Technology', 'Software engineering, cloud infrastructure, cybersecurity, and technical support.'),
    ('Finance', 'Financial planning, payroll processing, accounting, audits, and compliance.'),
    ('Marketing', 'Brand strategy, digital campaigns, content marketing, and market research.'),
    ('Sales', 'Enterprise sales, client acquisition, account management, and revenue growth.'),
    ('Operations', 'Business process optimization, logistics, vendor management, and daily operations.');

-- 2. Seed 20 Fictional Indian Employees (EMP001 - EMP020)
-- Salaries range between INR 25,000 and INR 1,20,000 per month
INSERT IGNORE INTO employees
    (employee_code, first_name, last_name, email, phone_number, gender, department_id, designation, salary, joining_date, employment_status, address)
VALUES
    ('EMP001', 'Aarav',    'Sharma',      'employee@emptrack.example',       '9876543210', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Information Technology'), 'Senior Software Engineer', 95000.00,  '2023-02-15', 'ACTIVE',   'Hitech City, Hyderabad, Telangana'),
    ('EMP002', 'Priya',    'Nair',        'priya.nair@emptrack.example',     '9876543211', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Information Technology'), 'Tech Lead',                118000.00, '2022-06-10', 'ACTIVE',   'Indiranagar, Bengaluru, Karnataka'),
    ('EMP003', 'Rohan',    'Verma',       'rohan.verma@emptrack.example',    '9876543212', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Human Resources'),        'HR Manager',               72000.00,  '2022-09-01', 'ACTIVE',   'Connaught Place, New Delhi'),
    ('EMP004', 'Ananya',   'Reddy',       'ananya.reddy@emptrack.example',   '9876543213', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Finance'),                'Senior Accountant',        68000.00,  '2023-01-20', 'ACTIVE',   'Banjara Hills, Hyderabad, Telangana'),
    ('EMP005', 'Vikram',   'Patel',       'vikram.patel@emptrack.example',   '9876543214', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Sales'),                  'Sales Director',           112000.00, '2021-11-05', 'ACTIVE',   'SG Highway, Ahmedabad, Gujarat'),
    ('EMP006', 'Sneha',    'Iyer',        'sneha.iyer@emptrack.example',     '9876543215', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Marketing'),              'Digital Marketing Lead',   64000.00,  '2023-04-12', 'ACTIVE',   'Adyar, Chennai, Tamil Nadu'),
    ('EMP007', 'Karthik',  'Rao',         'karthik.rao@emptrack.example',    '9876543216', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Information Technology'), 'Backend Developer',        78000.00,  '2023-07-03', 'ACTIVE',   'Gachibowli, Hyderabad, Telangana'),
    ('EMP008', 'Meera',    'Kulkarni',    'meera.kulkarni@emptrack.example', '9876543217', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Operations'),             'Operations Manager',       81000.00,  '2022-03-18', 'ACTIVE',   'Kothrud, Pune, Maharashtra'),
    ('EMP009', 'Arjun',    'Mehta',       'arjun.mehta@emptrack.example',    '9876543218', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Finance'),                'Financial Analyst',        56000.00,  '2024-01-08', 'ACTIVE',   'Andheri West, Mumbai, Maharashtra'),
    ('EMP010', 'Divya',    'Krishnan',    'divya.krishnan@emptrack.example', '9876543219', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Information Technology'), 'QA Automation Engineer',   54000.00,  '2024-02-19', 'ACTIVE',   'Whitefield, Bengaluru, Karnataka'),
    ('EMP011', 'Siddharth','Joshi',       'siddharth.joshi@emptrack.example','9876543220', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Sales'),                  'Key Account Executive',    48000.00,  '2024-03-11', 'ACTIVE',   'Viman Nagar, Pune, Maharashtra'),
    ('EMP012', 'Neha',     'Gupta',       'neha.gupta@emptrack.example',     '9876543221', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Human Resources'),        'Talent Acquisition Spec.', 46000.00,  '2024-04-22', 'ACTIVE',   'Sector 62, Noida, Uttar Pradesh'),
    ('EMP013', 'Rahul',    'Desai',       'rahul.desai@emptrack.example',    '9876543222', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Marketing'),              'Content Strategist',       42000.00,  '2024-06-03', 'ACTIVE',   'Navrangpura, Ahmedabad, Gujarat'),
    ('EMP014', 'Kavya',    'Menon',       'kavya.menon@emptrack.example',    '9876543223', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Information Technology'), 'Frontend Developer',       62000.00,  '2024-07-15', 'ACTIVE',   'Kakkanad, Kochi, Kerala'),
    ('EMP015', 'Aditya',   'Banerjee',    'aditya.banerjee@emptrack.example','9876543224', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Operations'),             'Logistics Coordinator',    38000.00,  '2023-10-09', 'INACTIVE', 'Salt Lake, Kolkata, West Bengal'),
    ('EMP016', 'Pooja',    'Bhat',        'pooja.bhat@emptrack.example',     '9876543225', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Finance'),                'Payroll Executive',        44000.00,  '2024-08-19', 'ACTIVE',   'Jayanagar, Bengaluru, Karnataka'),
    ('EMP017', 'Nikhil',   'Agarwal',     'nikhil.agarwal@emptrack.example', '9876543226', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Sales'),                  'Inside Sales Associate',   32000.00,  '2025-01-13', 'ACTIVE',   'Malviya Nagar, Jaipur, Rajasthan'),
    ('EMP018', 'Riya',     'Chatterjee',  'riya.chatterjee@emptrack.example','9876543227', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Marketing'),              'Social Media Executive',   29000.00,  '2025-02-05', 'INACTIVE', 'Ballygunge, Kolkata, West Bengal'),
    ('EMP019', 'Varun',    'Kapoor',      'varun.kapoor@emptrack.example',   '9876543228', 'MALE',   (SELECT id FROM departments WHERE department_name = 'Operations'),             'Process Analyst',          51000.00,  '2025-03-17', 'ACTIVE',   'DLF Phase 3, Gurugram, Haryana'),
    ('EMP020', 'Ishita',   'Malhotra',    'ishita.malhotra@emptrack.example','9876543229', 'FEMALE', (SELECT id FROM departments WHERE department_name = 'Human Resources'),        'HR Coordinator',           28000.00,  '2025-05-02', 'INACTIVE', 'Model Town, Chandigarh');

-- 3. Synchronize employee_code_sequence above the highest existing EMP code
UPDATE employee_code_sequence
SET next_val = GREATEST(
    next_val,
    COALESCE((SELECT MAX(CAST(SUBSTRING(employee_code, 4) AS UNSIGNED)) + 1 FROM employees), 1)
)
WHERE id = 1;
