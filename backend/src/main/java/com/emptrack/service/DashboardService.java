package com.emptrack.service;

import com.emptrack.dto.DashboardResponse;
import com.emptrack.dto.DepartmentDistributionResponse;
import com.emptrack.dto.EmployeeResponse;
import com.emptrack.dto.JoiningTrendResponse;
import com.emptrack.entity.EmploymentStatus;
import com.emptrack.repository.DepartmentRepository;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.util.EmployeeMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Month;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final EmployeeMapper employeeMapper;

    @Transactional(readOnly = true)
    public DashboardResponse getStatistics() {
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByEmploymentStatus(EmploymentStatus.ACTIVE);
        long inactiveEmployees = employeeRepository.countByEmploymentStatus(EmploymentStatus.INACTIVE);
        long totalDepartments = departmentRepository.count();

        BigDecimal totalExpenditure = EmployeeService.safeScale(
                employeeRepository.sumSalaryByStatus(EmploymentStatus.ACTIVE)
        );
        Double avgDouble = employeeRepository.avgSalaryByStatus(EmploymentStatus.ACTIVE);
        BigDecimal avgSalary = avgDouble == null
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.valueOf(avgDouble).setScale(2, RoundingMode.HALF_UP);
        BigDecimal highestSalary = EmployeeService.safeScale(
                employeeRepository.maxSalaryByStatus(EmploymentStatus.ACTIVE)
        );
        BigDecimal lowestSalary = EmployeeService.safeScale(
                employeeRepository.minSalaryByStatus(EmploymentStatus.ACTIVE)
        );

        return DashboardResponse.builder()
                .totalEmployees(totalEmployees)
                .activeEmployees(activeEmployees)
                .inactiveEmployees(inactiveEmployees)
                .totalDepartments(totalDepartments)
                .averageMonthlySalary(avgSalary)
                .totalMonthlySalaryExpenditure(totalExpenditure)
                .highestSalary(highestSalary)
                .lowestSalary(lowestSalary)
                .build();
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> getRecentEmployees(int limit) {
        int safeLimit = Math.min(Math.max(limit, 1), 20);
        return employeeRepository.findAllByOrderByCreatedAtDescIdDesc(PageRequest.of(0, safeLimit))
                .stream()
                .map(employeeMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<DepartmentDistributionResponse> getDepartmentDistribution() {
        return employeeRepository.fetchDepartmentWiseAggregates().stream()
                .map(row -> DepartmentDistributionResponse.builder()
                        .departmentId(((Number) row[0]).longValue())
                        .departmentName((String) row[1])
                        .employeeCount(row[2] != null ? ((Number) row[2]).longValue() : 0L)
                        .activeEmployeeCount(row[3] != null ? ((Number) row[3]).longValue() : 0L)
                        .totalSalaryExpenditure(toBigDecimal(row[4]))
                        .averageSalary(toBigDecimal(row[5]))
                        .build())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JoiningTrendResponse> getJoiningTrends() {
        return employeeRepository.fetchMonthlyJoiningTrends().stream()
                .map(row -> {
                    int year = ((Number) row[0]).intValue();
                    int month = ((Number) row[1]).intValue();
                    long count = ((Number) row[2]).longValue();
                    String monthShort = Month.of(month).getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
                    return JoiningTrendResponse.builder()
                            .year(year)
                            .month(month)
                            .label(monthShort + " " + year)
                            .count(count)
                            .build();
                })
                .toList();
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
