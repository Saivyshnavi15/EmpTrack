package com.emptrack.config;

import com.emptrack.entity.*;
import com.emptrack.repository.DepartmentRepository;
import com.emptrack.repository.EmployeeCodeSequenceRepository;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Idempotent development data seeder.
 * Creates the 6 default departments, 20 fictional Indian employees,
 * and demo ADMIN / EMPLOYEE login accounts ONLY when absent.
 * Passwords are read exclusively from environment variables.
 */
@Slf4j
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements ApplicationRunner {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final EmployeeCodeSequenceRepository sequenceRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.admin-email:admin@emptrack.example}")
    private String adminEmail;

    @Value("${app.seed.admin-password:}")
    private String adminPassword;

    @Value("${app.seed.employee-email:employee@emptrack.example}")
    private String employeeEmail;

    @Value("${app.seed.employee-password:}")
    private String employeePassword;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        Map<String, Department> departments = seedDepartments();
        seedEmployees(departments);
        syncEmployeeSequence();
        seedUsers(departments);
    }

    private Map<String, Department> seedDepartments() {
        List<String[]> defaults = List.of(
                new String[]{"Human Resources", "Talent acquisition, onboarding, employee relations, and workplace culture."},
                new String[]{"Information Technology", "Software engineering, cloud infrastructure, cybersecurity, and technical support."},
                new String[]{"Finance", "Financial planning, payroll processing, accounting, audits, and compliance."},
                new String[]{"Marketing", "Brand strategy, digital campaigns, content marketing, and market research."},
                new String[]{"Sales", "Enterprise sales, client acquisition, account management, and revenue growth."},
                new String[]{"Operations", "Business process optimization, logistics, vendor management, and daily operations."}
        );

        Map<String, Department> map = new HashMap<>();
        for (String[] entry : defaults) {
            Department dept = departmentRepository.findByDepartmentNameIgnoreCase(entry[0])
                    .orElseGet(() -> departmentRepository.save(
                            Department.builder()
                                    .departmentName(entry[0])
                                    .description(entry[1])
                                    .build()
                    ));
            map.put(entry[0], dept);
        }
        return map;
    }

    private void seedEmployees(Map<String, Department> depts) {
        if (employeeRepository.count() > 0) {
            return;
        }

        List<Employee> sampleEmployees = List.of(
                buildEmp("EMP001", "Aarav",     "Sharma",     employeeEmail,                        "9876543210", Gender.MALE,   depts.get("Information Technology"), "Senior Software Engineer", "95000.00",  "2023-02-15", EmploymentStatus.ACTIVE,   "Hitech City, Hyderabad, Telangana"),
                buildEmp("EMP002", "Priya",     "Nair",       "priya.nair@emptrack.example",        "9876543211", Gender.FEMALE, depts.get("Information Technology"), "Tech Lead",                "118000.00", "2022-06-10", EmploymentStatus.ACTIVE,   "Indiranagar, Bengaluru, Karnataka"),
                buildEmp("EMP003", "Rohan",     "Verma",      "rohan.verma@emptrack.example",       "9876543212", Gender.MALE,   depts.get("Human Resources"),        "HR Manager",               "72000.00",  "2022-09-01", EmploymentStatus.ACTIVE,   "Connaught Place, New Delhi"),
                buildEmp("EMP004", "Ananya",    "Reddy",      "ananya.reddy@emptrack.example",      "9876543213", Gender.FEMALE, depts.get("Finance"),                "Senior Accountant",        "68000.00",  "2023-01-20", EmploymentStatus.ACTIVE,   "Banjara Hills, Hyderabad, Telangana"),
                buildEmp("EMP005", "Vikram",    "Patel",      "vikram.patel@emptrack.example",      "9876543214", Gender.MALE,   depts.get("Sales"),                  "Sales Director",           "112000.00", "2021-11-05", EmploymentStatus.ACTIVE,   "SG Highway, Ahmedabad, Gujarat"),
                buildEmp("EMP006", "Sneha",     "Iyer",       "sneha.iyer@emptrack.example",        "9876543215", Gender.FEMALE, depts.get("Marketing"),              "Digital Marketing Lead",   "64000.00",  "2023-04-12", EmploymentStatus.ACTIVE,   "Adyar, Chennai, Tamil Nadu"),
                buildEmp("EMP007", "Karthik",   "Rao",        "karthik.rao@emptrack.example",       "9876543216", Gender.MALE,   depts.get("Information Technology"), "Backend Developer",        "78000.00",  "2023-07-03", EmploymentStatus.ACTIVE,   "Gachibowli, Hyderabad, Telangana"),
                buildEmp("EMP008", "Meera",     "Kulkarni",   "meera.kulkarni@emptrack.example",    "9876543217", Gender.FEMALE, depts.get("Operations"),             "Operations Manager",       "81000.00",  "2022-03-18", EmploymentStatus.ACTIVE,   "Kothrud, Pune, Maharashtra"),
                buildEmp("EMP009", "Arjun",     "Mehta",      "arjun.mehta@emptrack.example",       "9876543218", Gender.MALE,   depts.get("Finance"),                "Financial Analyst",        "56000.00",  "2024-01-08", EmploymentStatus.ACTIVE,   "Andheri West, Mumbai, Maharashtra"),
                buildEmp("EMP010", "Divya",     "Krishnan",   "divya.krishnan@emptrack.example",    "9876543219", Gender.FEMALE, depts.get("Information Technology"), "QA Automation Engineer",   "54000.00",  "2024-02-19", EmploymentStatus.ACTIVE,   "Whitefield, Bengaluru, Karnataka"),
                buildEmp("EMP011", "Siddharth", "Joshi",      "siddharth.joshi@emptrack.example",   "9876543220", Gender.MALE,   depts.get("Sales"),                  "Key Account Executive",    "48000.00",  "2024-03-11", EmploymentStatus.ACTIVE,   "Viman Nagar, Pune, Maharashtra"),
                buildEmp("EMP012", "Neha",      "Gupta",      "neha.gupta@emptrack.example",        "9876543221", Gender.FEMALE, depts.get("Human Resources"),        "Talent Acquisition Spec.", "46000.00",  "2024-04-22", EmploymentStatus.ACTIVE,   "Sector 62, Noida, Uttar Pradesh"),
                buildEmp("EMP013", "Rahul",     "Desai",      "rahul.desai@emptrack.example",       "9876543222", Gender.MALE,   depts.get("Marketing"),              "Content Strategist",       "42000.00",  "2024-06-03", EmploymentStatus.ACTIVE,   "Navrangpura, Ahmedabad, Gujarat"),
                buildEmp("EMP014", "Kavya",     "Menon",      "kavya.menon@emptrack.example",       "9876543223", Gender.FEMALE, depts.get("Information Technology"), "Frontend Developer",       "62000.00",  "2024-07-15", EmploymentStatus.ACTIVE,   "Kakkanad, Kochi, Kerala"),
                buildEmp("EMP015", "Aditya",    "Banerjee",   "aditya.banerjee@emptrack.example",   "9876543224", Gender.MALE,   depts.get("Operations"),             "Logistics Coordinator",    "38000.00",  "2023-10-09", EmploymentStatus.INACTIVE, "Salt Lake, Kolkata, West Bengal"),
                buildEmp("EMP016", "Pooja",     "Bhat",       "pooja.bhat@emptrack.example",        "9876543225", Gender.FEMALE, depts.get("Finance"),                "Payroll Executive",        "44000.00",  "2024-08-19", EmploymentStatus.ACTIVE,   "Jayanagar, Bengaluru, Karnataka"),
                buildEmp("EMP017", "Nikhil",    "Agarwal",    "nikhil.agarwal@emptrack.example",    "9876543226", Gender.MALE,   depts.get("Sales"),                  "Inside Sales Associate",   "32000.00",  "2025-01-13", EmploymentStatus.ACTIVE,   "Malviya Nagar, Jaipur, Rajasthan"),
                buildEmp("EMP018", "Riya",      "Chatterjee", "riya.chatterjee@emptrack.example",   "9876543227", Gender.FEMALE, depts.get("Marketing"),              "Social Media Executive",   "29000.00",  "2025-02-05", EmploymentStatus.INACTIVE, "Ballygunge, Kolkata, West Bengal"),
                buildEmp("EMP019", "Varun",     "Kapoor",     "varun.kapoor@emptrack.example",      "9876543228", Gender.MALE,   depts.get("Operations"),             "Process Analyst",          "51000.00",  "2025-03-17", EmploymentStatus.ACTIVE,   "DLF Phase 3, Gurugram, Haryana"),
                buildEmp("EMP020", "Ishita",    "Malhotra",   "ishita.malhotra@emptrack.example",   "9876543229", Gender.FEMALE, depts.get("Human Resources"),        "HR Coordinator",           "28000.00",  "2025-05-02", EmploymentStatus.INACTIVE, "Model Town, Chandigarh")
        );

        employeeRepository.saveAll(sampleEmployees);
        log.info("Seeded {} sample employees into EmpTrack.", sampleEmployees.size());
    }

    private void syncEmployeeSequence() {
        long maxNumber = 0;
        for (String code : employeeRepository.findAllEmployeeCodes()) {
            if (code != null && code.startsWith("EMP")) {
                try {
                    long num = Long.parseLong(code.substring(3));
                    if (num > maxNumber) {
                        maxNumber = num;
                    }
                } catch (NumberFormatException ignored) {
                    // Ignore non-standard codes
                }
            }
        }
        long targetNext = maxNumber + 1;
        EmployeeCodeSequence seq = sequenceRepository.findById(EmployeeCodeSequence.SINGLETON_ID)
                .orElse(new EmployeeCodeSequence(EmployeeCodeSequence.SINGLETON_ID, 1L));
        if (seq.getNextVal() < targetNext) {
            seq.setNextVal(targetNext);
            sequenceRepository.save(seq);
        } else if (!sequenceRepository.existsById(EmployeeCodeSequence.SINGLETON_ID)) {
            sequenceRepository.save(seq);
        }
    }

    private void seedUsers(Map<String, Department> departments) {
        // Admin demo account
        if (adminPassword != null && !adminPassword.isBlank()) {
            userRepository.findByEmailIgnoreCase(adminEmail).ifPresentOrElse(
                user -> {
                    user.setPasswordHash(passwordEncoder.encode(adminPassword));
                    user.setEnabled(true);
                    userRepository.save(user);
                    log.info("Synchronized demo ADMIN account: {}", adminEmail);
                },
                () -> {
                userRepository.save(User.builder()
                        .email(adminEmail.toLowerCase())
                        .passwordHash(passwordEncoder.encode(adminPassword))
                        .role(Role.ADMIN)
                        .enabled(true)
                        .build());
                log.info("Seeded demo ADMIN account: {}", adminEmail);
                }
            );
        } else {
            log.warn("DEMO_ADMIN_PASSWORD is not set. Skipping demo ADMIN account creation for {}.", adminEmail);
        }

        // Primary employee demo account (linked to EMP001)
        if (employeePassword != null && !employeePassword.isBlank()) {
            userRepository.findByEmailIgnoreCase(employeeEmail).ifPresentOrElse(
                user -> {
                    user.setPasswordHash(passwordEncoder.encode(employeePassword));
                    user.setEnabled(true);
                    userRepository.save(user);
                    log.info("Synchronized demo EMPLOYEE account: {}", employeeEmail);
                },
                () -> {
                Employee emp1 = employeeRepository.findByEmailIgnoreCase(employeeEmail)
                        .orElseGet(() -> createDemoEmployee(
                                departments, employeeEmail, "Demo", "Employee"
                        ));
                if (emp1 != null && !userRepository.existsByEmployeeId(emp1.getId())) {
                    userRepository.save(User.builder()
                            .email(emp1.getEmail().toLowerCase())
                            .passwordHash(passwordEncoder.encode(employeePassword))
                            .role(Role.EMPLOYEE)
                            .enabled(true)
                            .employee(emp1)
                            .build());
                    log.info("Seeded demo EMPLOYEE account: {}", emp1.getEmail());
                }
                }
            );
        } else {
            log.warn("DEMO_EMPLOYEE_PASSWORD is not set. Skipping demo EMPLOYEE account creation for {}.", employeeEmail);
        }

        // Second demo employee account (linked to EMP002) using DEMO_EMPLOYEE_PASSWORD
        String secondEmail = "priya.nair@emptrack.example";
        if (employeePassword != null && !employeePassword.isBlank()) {
            userRepository.findByEmailIgnoreCase(secondEmail).ifPresentOrElse(
                user -> {
                    user.setPasswordHash(passwordEncoder.encode(employeePassword));
                    user.setEnabled(true);
                    userRepository.save(user);
                    log.info("Synchronized second demo EMPLOYEE account: {}", secondEmail);
                },
                () -> {
                Employee emp2 = employeeRepository.findByEmailIgnoreCase(secondEmail)
                        .orElseGet(() -> createDemoEmployee(
                                departments, secondEmail, "Priya", "Nair"
                        ));
                if (emp2 != null && !userRepository.existsByEmployeeId(emp2.getId())) {
                    userRepository.save(User.builder()
                            .email(emp2.getEmail().toLowerCase())
                            .passwordHash(passwordEncoder.encode(employeePassword))
                            .role(Role.EMPLOYEE)
                            .enabled(true)
                            .employee(emp2)
                            .build());
                    log.info("Seeded second demo EMPLOYEE account: {}", secondEmail);
                }
                }
            );
        }
    }

    private Employee createDemoEmployee(
            Map<String, Department> departments,
            String email,
            String firstName,
            String lastName
    ) {
        EmployeeCodeSequence sequence = sequenceRepository.findById(EmployeeCodeSequence.SINGLETON_ID)
                .orElse(new EmployeeCodeSequence(EmployeeCodeSequence.SINGLETON_ID, 1L));
        long nextNumber = sequence.getNextVal();
        String employeeCode;

        do {
            employeeCode = String.format("EMP%03d", nextNumber++);
        } while (employeeRepository.existsByEmployeeCode(employeeCode));

        Employee employee = employeeRepository.save(buildEmp(
                employeeCode,
                firstName,
                lastName,
                email,
                "0000000000",
                Gender.PREFER_NOT_TO_SAY,
                departments.get("Information Technology"),
                "Demo Employee",
                "1.00",
                LocalDate.now().toString(),
                EmploymentStatus.ACTIVE,
                "Demo account"
        ));

        sequence.setNextVal(nextNumber);
        sequenceRepository.save(sequence);
        log.info("Created demo EMPLOYEE record: {}", email);
        return employee;
    }

    private Employee buildEmp(
            String code, String firstName, String lastName, String email, String phone,
            Gender gender, Department dept, String designation, String salary,
            String joiningDate, EmploymentStatus status, String address
    ) {
        return Employee.builder()
                .employeeCode(code)
                .firstName(firstName)
                .lastName(lastName)
                .email(email.toLowerCase())
                .phoneNumber(phone)
                .gender(gender)
                .department(dept)
                .designation(designation)
                .salary(new BigDecimal(salary))
                .joiningDate(LocalDate.parse(joiningDate))
                .employmentStatus(status)
                .address(address)
                .build();
    }
}
