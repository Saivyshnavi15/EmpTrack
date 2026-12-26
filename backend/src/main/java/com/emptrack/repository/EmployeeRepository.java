package com.emptrack.repository;

import com.emptrack.entity.Employee;
import com.emptrack.entity.EmploymentStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long>, JpaSpecificationExecutor<Employee> {

    @EntityGraph(attributePaths = {"department", "userAccount"})
    Optional<Employee> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"department"})
    Optional<Employee> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    boolean existsByEmployeeCode(String employeeCode);

    long countByDepartmentId(Long departmentId);

    long countByEmploymentStatus(EmploymentStatus status);

    @EntityGraph(attributePaths = {"department", "userAccount"})
    List<Employee> findByDepartmentIdOrderByFirstNameAscLastNameAsc(Long departmentId);

    @EntityGraph(attributePaths = {"department"})
    List<Employee> findAllByOrderByCreatedAtDescIdDesc(Pageable pageable);

    @EntityGraph(attributePaths = {"department"})
    @Query("""
            SELECT e FROM Employee e
            WHERE e.employmentStatus = :status
              AND (:departmentId IS NULL OR e.department.id = :departmentId)
            ORDER BY e.salary DESC, e.firstName ASC
            """)
    List<Employee> findActiveByDepartmentOrderedBySalary(
            @Param("status") EmploymentStatus status,
            @Param("departmentId") Long departmentId
    );

    @Query("SELECT COALESCE(SUM(e.salary), 0) FROM Employee e WHERE e.employmentStatus = :status")
    BigDecimal sumSalaryByStatus(@Param("status") EmploymentStatus status);

    @Query("SELECT AVG(e.salary) FROM Employee e WHERE e.employmentStatus = :status")
    Double avgSalaryByStatus(@Param("status") EmploymentStatus status);

    @Query("SELECT MAX(e.salary) FROM Employee e WHERE e.employmentStatus = :status")
    BigDecimal maxSalaryByStatus(@Param("status") EmploymentStatus status);

    @Query("SELECT MIN(e.salary) FROM Employee e WHERE e.employmentStatus = :status")
    BigDecimal minSalaryByStatus(@Param("status") EmploymentStatus status);

    @Query("""
            SELECT d.id, d.departmentName, COUNT(e),
                   SUM(CASE WHEN e.employmentStatus = com.emptrack.entity.EmploymentStatus.ACTIVE THEN 1 ELSE 0 END),
                   SUM(CASE WHEN e.employmentStatus = com.emptrack.entity.EmploymentStatus.ACTIVE THEN e.salary ELSE 0 END),
                   AVG(CASE WHEN e.employmentStatus = com.emptrack.entity.EmploymentStatus.ACTIVE THEN e.salary ELSE NULL END),
                   MAX(CASE WHEN e.employmentStatus = com.emptrack.entity.EmploymentStatus.ACTIVE THEN e.salary ELSE NULL END),
                   MIN(CASE WHEN e.employmentStatus = com.emptrack.entity.EmploymentStatus.ACTIVE THEN e.salary ELSE NULL END)
            FROM Department d
            LEFT JOIN d.employees e
            GROUP BY d.id, d.departmentName
            ORDER BY d.departmentName ASC
            """)
    List<Object[]> fetchDepartmentWiseAggregates();

    @Query("""
            SELECT YEAR(e.joiningDate), MONTH(e.joiningDate), COUNT(e)
            FROM Employee e
            GROUP BY YEAR(e.joiningDate), MONTH(e.joiningDate)
            ORDER BY YEAR(e.joiningDate) ASC, MONTH(e.joiningDate) ASC
            """)
    List<Object[]> fetchMonthlyJoiningTrends();

    @Query("SELECT e.salary FROM Employee e WHERE e.employmentStatus = :status")
    List<BigDecimal> findSalariesByStatus(@Param("status") EmploymentStatus status);

    @Query("SELECT e.employeeCode FROM Employee e")
    List<String> findAllEmployeeCodes();
}
