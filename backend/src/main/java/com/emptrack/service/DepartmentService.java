package com.emptrack.service;

import com.emptrack.dto.DepartmentRequest;
import com.emptrack.dto.DepartmentResponse;
import com.emptrack.dto.EmployeeResponse;
import com.emptrack.entity.Department;
import com.emptrack.exception.BusinessException;
import com.emptrack.exception.DuplicateResourceException;
import com.emptrack.exception.ResourceNotFoundException;
import com.emptrack.repository.DepartmentRepository;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.util.EmployeeMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper employeeMapper;

    @Transactional
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        String name = request.getDepartmentName().trim();
        if (departmentRepository.existsByDepartmentNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Department '" + name + "' already exists.");
        }

        Department department = Department.builder()
                .departmentName(name)
                .description(request.getDescription() != null ? request.getDescription().trim() : null)
                .build();

        Department saved = departmentRepository.save(department);
        return DepartmentResponse.builder()
                .id(saved.getId())
                .departmentName(saved.getDepartmentName())
                .description(saved.getDescription())
                .employeeCount(0)
                .activeEmployeeCount(0)
                .averageSalary(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .totalSalaryExpenditure(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                .createdAt(saved.getCreatedAt())
                .updatedAt(saved.getUpdatedAt())
                .build();
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments(String search) {
        List<Department> departments = departmentRepository.searchDepartments(search);
        Map<Long, Object[]> aggregateMap = new HashMap<>();
        for (Object[] row : employeeRepository.fetchDepartmentWiseAggregates()) {
            aggregateMap.put(((Number) row[0]).longValue(), row);
        }

        return departments.stream().map(dept -> {
            Object[] agg = aggregateMap.get(dept.getId());
            long totalCount = agg != null ? toLong(agg[2]) : 0L;
            long activeCount = agg != null ? toLong(agg[3]) : 0L;
            BigDecimal totalSal = agg != null ? toBigDecimal(agg[4]) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            BigDecimal avgSal = agg != null ? toBigDecimal(agg[5]) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

            return DepartmentResponse.builder()
                    .id(dept.getId())
                    .departmentName(dept.getDepartmentName())
                    .description(dept.getDescription())
                    .employeeCount(totalCount)
                    .activeEmployeeCount(activeCount)
                    .averageSalary(avgSal)
                    .totalSalaryExpenditure(totalSal)
                    .createdAt(dept.getCreatedAt())
                    .updatedAt(dept.getUpdatedAt())
                    .build();
        }).toList();
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));

        List<EmployeeResponse> employees = employeeRepository
                .findByDepartmentIdOrderByFirstNameAscLastNameAsc(id)
                .stream()
                .map(employeeMapper::toResponse)
                .toList();

        List<BigDecimal> activeSalaries = employees.stream()
                .filter(e -> e.getEmploymentStatus() != null && e.getEmploymentStatus().name().equals("ACTIVE"))
                .map(EmployeeResponse::getSalary)
                .toList();

        BigDecimal totalSalary = activeSalaries.stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal avgSalary = activeSalaries.isEmpty()
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : totalSalary.divide(BigDecimal.valueOf(activeSalaries.size()), 2, RoundingMode.HALF_UP);

        return DepartmentResponse.builder()
                .id(dept.getId())
                .departmentName(dept.getDepartmentName())
                .description(dept.getDescription())
                .employeeCount(employees.size())
                .activeEmployeeCount(activeSalaries.size())
                .averageSalary(avgSalary)
                .totalSalaryExpenditure(totalSalary)
                .createdAt(dept.getCreatedAt())
                .updatedAt(dept.getUpdatedAt())
                .employees(employees)
                .build();
    }

    @Transactional
    public DepartmentResponse updateDepartment(Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));

        String newName = request.getDepartmentName().trim();
        if (departmentRepository.existsByDepartmentNameIgnoreCaseAndIdNot(newName, id)) {
            throw new DuplicateResourceException("Another department with name '" + newName + "' already exists.");
        }

        dept.setDepartmentName(newName);
        dept.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        departmentRepository.save(dept);
        return getDepartmentById(id);
    }

    @Transactional
    public void deleteDepartment(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));

        long employeeCount = employeeRepository.countByDepartmentId(id);
        if (employeeCount > 0) {
            throw new BusinessException(
                    "Cannot delete '" + dept.getDepartmentName() + "' because " + employeeCount
                            + " employee(s) are currently assigned to this department. Reassign or remove them first."
            );
        }

        departmentRepository.delete(dept);
    }

    private long toLong(Object val) {
        return val == null ? 0L : ((Number) val).longValue();
    }

    private BigDecimal toBigDecimal(Object val) {
        if (val == null) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        if (val instanceof BigDecimal bd) {
            return bd.setScale(2, RoundingMode.HALF_UP);
        }
        return BigDecimal.valueOf(((Number) val).doubleValue()).setScale(2, RoundingMode.HALF_UP);
    }
}
