package com.emptrack.security;

import com.emptrack.entity.*;
import com.emptrack.repository.DepartmentRepository;
import com.emptrack.repository.EmployeeCodeSequenceRepository;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerSecurityTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private DepartmentRepository departmentRepository;
    @Autowired private EmployeeCodeSequenceRepository sequenceRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    private Employee emp1;
    private Employee emp2;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
        employeeRepository.deleteAll();
        departmentRepository.deleteAll();
        sequenceRepository.save(new EmployeeCodeSequence(1L, 3L));

        Department dept = departmentRepository.save(
                Department.builder().departmentName("IT").description("Tech").build()
        );

        emp1 = employeeRepository.save(Employee.builder()
                .employeeCode("EMP001")
                .firstName("Aarav")
                .lastName("Sharma")
                .email("emp1@emptrack.example")
                .phoneNumber("9876543210")
                .department(dept)
                .designation("Developer")
                .salary(new BigDecimal("80000.00"))
                .joiningDate(LocalDate.of(2024, 1, 10))
                .employmentStatus(EmploymentStatus.ACTIVE)
                .build());

        emp2 = employeeRepository.save(Employee.builder()
                .employeeCode("EMP002")
                .firstName("Priya")
                .lastName("Nair")
                .email("emp2@emptrack.example")
                .phoneNumber("9876543211")
                .department(dept)
                .designation("Lead")
                .salary(new BigDecimal("110000.00"))
                .joiningDate(LocalDate.of(2023, 5, 10))
                .employmentStatus(EmploymentStatus.ACTIVE)
                .build());

        userRepository.save(User.builder()
                .email("admin@emptrack.example")
                .passwordHash(passwordEncoder.encode("AdminPass@123"))
                .role(Role.ADMIN)
                .enabled(true)
                .build());

        userRepository.save(User.builder()
                .email("emp1@emptrack.example")
                .passwordHash(passwordEncoder.encode("EmpPass@123"))
                .role(Role.EMPLOYEE)
                .enabled(true)
                .employee(emp1)
                .build());

        userRepository.save(User.builder()
                .email("disabled@emptrack.example")
                .passwordHash(passwordEncoder.encode("Disabled@123"))
                .role(Role.EMPLOYEE)
                .enabled(false)
                .employee(emp2)
                .build());
    }

    @Test
    void unauthenticatedAccess_returns401() throws Exception {
        mockMvc.perform(get("/api/employees"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/profile/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void login_setsHttpOnlyCookieAndAllowsAdminAccess() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@emptrack.example",
                                "password", "AdminPass@123"
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andReturn();

        Cookie jwtCookie = loginResult.getResponse().getCookie("EMPTRACK_TOKEN");
        assertThat(jwtCookie).isNotNull();
        assertThat(jwtCookie.isHttpOnly()).isTrue();

        mockMvc.perform(get("/api/employees").cookie(jwtCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2));

        mockMvc.perform(get("/api/dashboard/statistics").cookie(jwtCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEmployees").value(2))
                .andExpect(jsonPath("$.totalMonthlySalaryExpenditure").value(190000.00));
    }

    @Test
    void login_invalidCredentialsReturns401() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@emptrack.example",
                                "password", "WrongPassword!"
                        ))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void login_disabledAccountReturns403() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "disabled@emptrack.example",
                                "password", "Disabled@123"
                        ))))
                .andExpect(status().isForbidden());
    }

    @Test
    void employeeRole_blockedFromAdminEndpointsAndOtherEmployeeData() throws Exception {
        Cookie empCookie = loginAndGetCookie("emp1@emptrack.example", "EmpPass@123");

        // Blocked from admin endpoints
        mockMvc.perform(get("/api/employees").cookie(empCookie))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/employees/" + emp2.getId()).cookie(empCookie))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/dashboard/statistics").cookie(empCookie))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/salaries/statistics").cookie(empCookie))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/departments").cookie(empCookie))
                .andExpect(status().isForbidden());

        // Allowed to view own profile and salary ONLY
        mockMvc.perform(get("/api/profile/me").cookie(empCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.employeeCode").value("EMP001"))
                .andExpect(jsonPath("$.email").value("emp1@emptrack.example"));

        mockMvc.perform(get("/api/profile/me/salary").cookie(empCookie))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlySalary").value(80000.00))
                .andExpect(jsonPath("$.estimatedAnnualSalary").value(960000.00));

        // Allowed to update own phone number
        mockMvc.perform(put("/api/profile/me/phone")
                        .with(csrf())
                        .cookie(empCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("phoneNumber", "9123456789"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phoneNumber").value("9123456789"));
    }

    @Test
    void changePassword_andReloginWorks() throws Exception {
        Cookie empCookie = loginAndGetCookie("emp1@emptrack.example", "EmpPass@123");

        mockMvc.perform(put("/api/auth/change-password")
                        .with(csrf())
                        .cookie(empCookie)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "currentPassword", "EmpPass@123",
                                "newPassword", "NewSecure@456",
                                "confirmPassword", "NewSecure@456"
                        ))))
                .andExpect(status().isOk());

        // Old password fails
        mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "emp1@emptrack.example",
                                "password", "EmpPass@123"
                        ))))
                .andExpect(status().isUnauthorized());

        // New password succeeds
        Cookie newCookie = loginAndGetCookie("emp1@emptrack.example", "NewSecure@456");
        assertThat(newCookie).isNotNull();
    }

    private Cookie loginAndGetCookie(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        return result.getResponse().getCookie("EMPTRACK_TOKEN");
    }
}
