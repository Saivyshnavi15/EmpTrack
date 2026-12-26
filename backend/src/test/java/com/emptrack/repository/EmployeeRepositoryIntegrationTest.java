package com.emptrack.repository;

import com.emptrack.entity.*;
import com.emptrack.util.EmployeeSpecification;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@ActiveProfiles("test")
class EmployeeRepositoryIntegrationTest {

    @Autowired private DepartmentRepository departmentRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private TestEntityManager entityManager;

    @Test
    void searchFilterSortAndAggregationsWorkTogether() {
        Department it = departmentRepository.save(Department.builder().departmentName("IT").build());
        Department hr = departmentRepository.save(Department.builder().departmentName("HR").build());

        employeeRepository.save(Employee.builder()
                .employeeCode("EMP001").firstName("Aarav").lastName("Sharma")
                .email("aarav@test.com").phoneNumber("9999999991").department(it)
                .designation("Dev").salary(new BigDecimal("90000.00"))
                .joiningDate(LocalDate.of(2024, 1, 10)).employmentStatus(EmploymentStatus.ACTIVE).build());

        employeeRepository.save(Employee.builder()
                .employeeCode("EMP002").firstName("Sneha").lastName("Iyer")
                .email("sneha@test.com").phoneNumber("9999999992").department(it)
                .designation("QA").salary(new BigDecimal("50000.00"))
                .joiningDate(LocalDate.of(2024, 1, 20)).employmentStatus(EmploymentStatus.INACTIVE).build());

        employeeRepository.save(Employee.builder()
                .employeeCode("EMP003").firstName("Rohan").lastName("Verma")
                .email("rohan@test.com").phoneNumber("9999999993").department(hr)
                .designation("HR").salary(new BigDecimal("60000.00"))
                .joiningDate(LocalDate.of(2024, 2, 15)).employmentStatus(EmploymentStatus.ACTIVE).build());

        // Full-name search + department + status filter
        Page<Employee> filtered = employeeRepository.findAll(
                EmployeeSpecification.filter("aarav sharma", it.getId(), EmploymentStatus.ACTIVE),
                PageRequest.of(0, 10, Sort.by(Sort.Direction.DESC, "salary"))
        );
        assertThat(filtered.getTotalElements()).isEqualTo(1);
        assertThat(filtered.getContent().get(0).getEmployeeCode()).isEqualTo("EMP001");

        // Active-only salary sum excludes INACTIVE Sneha (50k)
        assertThat(employeeRepository.sumSalaryByStatus(EmploymentStatus.ACTIVE))
                .isEqualByComparingTo("150000.00");

        // Department-wise aggregates return both departments
        List<Object[]> aggs = employeeRepository.fetchDepartmentWiseAggregates();
        assertThat(aggs).hasSize(2);

        // Monthly joining trends return Jan 2024 (2) and Feb 2024 (1)
        List<Object[]> trends = employeeRepository.fetchMonthlyJoiningTrends();
        assertThat(trends).hasSize(2);
    }

    @Test
    void deletingEmployeeCascadesLinkedUserAccount() {
        Department dept = departmentRepository.save(Department.builder().departmentName("Ops").build());
        Employee emp = employeeRepository.save(Employee.builder()
                .employeeCode("EMP010").firstName("Test").lastName("User")
                .email("cascade@test.com").phoneNumber("8888888888").department(dept)
                .designation("Analyst").salary(new BigDecimal("40000.00"))
                .joiningDate(LocalDate.of(2024, 3, 1)).employmentStatus(EmploymentStatus.ACTIVE).build());

        userRepository.save(User.builder()
                .email("cascade@test.com").passwordHash("$2a$12$dummyhashvalue12345678901234567890123456789012345")
                .role(Role.EMPLOYEE).enabled(true).employee(emp).build());
        entityManager.flush();
        entityManager.clear();

        Employee reloaded = employeeRepository.findWithDetailsById(emp.getId()).orElseThrow();
        employeeRepository.delete(reloaded);
        entityManager.flush();
        entityManager.clear();

        assertThat(userRepository.existsByEmailIgnoreCase("cascade@test.com")).isFalse();
    }
}
