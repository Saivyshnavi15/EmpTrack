package com.emptrack.repository;

import com.emptrack.entity.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Long> {

    Optional<Department> findByDepartmentNameIgnoreCase(String departmentName);

    boolean existsByDepartmentNameIgnoreCase(String departmentName);

    boolean existsByDepartmentNameIgnoreCaseAndIdNot(String departmentName, Long id);

    @Query("""
            SELECT d FROM Department d
            WHERE (:search IS NULL OR :search = ''
                OR LOWER(d.departmentName) LIKE LOWER(CONCAT('%', :search, '%'))
                OR LOWER(COALESCE(d.description, '')) LIKE LOWER(CONCAT('%', :search, '%')))
            ORDER BY d.departmentName ASC
            """)
    List<Department> searchDepartments(@Param("search") String search);
}
