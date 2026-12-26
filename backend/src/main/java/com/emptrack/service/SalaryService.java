package com.emptrack.service;

import com.emptrack.dto.DepartmentSalaryResponse;
import com.emptrack.dto.EmployeeResponse;
import com.emptrack.dto.SalaryBucketResponse;
import com.emptrack.dto.SalaryStatisticsResponse;
import com.emptrack.entity.EmploymentStatus;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.util.EmployeeMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SalaryService {

    private static final BigDecimal TWELVE = BigDecimal.valueOf(12);

    private final EmployeeRepository employeeRepository;
    private final EmployeeMapper employeeMapper;

    @Transactional(readOnly = true)
    public SalaryStatisticsResponse getSalaryStatistics() {
        long activeCount = employeeRepository.countByEmploymentStatus(EmploymentStatus.ACTIVE);
        BigDecimal totalMonthly = EmployeeService.safeScale(
                employeeRepository.sumSalaryByStatus(EmploymentStatus.ACTIVE)
        );
        BigDecimal estimatedAnnual = totalMonthly.multiply(TWELVE).setScale(2, RoundingMode.HALF_UP);

        Double avgDouble = employeeRepository.avgSalaryByStatus(EmploymentStatus.ACTIVE);
        BigDecimal avgMonthly = avgDouble == null
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.valueOf(avgDouble).setScale(2, RoundingMode.HALF_UP);

        BigDecimal highestMonthly = EmployeeService.safeScale(
                employeeRepository.maxSalaryByStatus(EmploymentStatus.ACTIVE)
        );
        BigDecimal lowestMonthly = EmployeeService.safeScale(
                employeeRepository.minSalaryByStatus(EmploymentStatus.ACTIVE)
        );

        List<BigDecimal> activeSalaries = employeeRepository.findSalariesByStatus(EmploymentStatus.ACTIVE);
        List<SalaryBucketResponse> distribution = buildDistributionBuckets(activeSalaries);

        return SalaryStatisticsResponse.builder()
                .activeEmployeeCount(activeCount)
                .totalMonthlyExpenditure(totalMonthly)
                .estimatedAnnualExpenditure(estimatedAnnual)
                .averageMonthlySalary(avgMonthly)
                .highestMonthlySalary(highestMonthly)
                .lowestMonthlySalary(lowestMonthly)
                .calculationNote("All salary totals, averages, extremes, and estimated annual figures (Monthly × 12) are calculated exclusively from ACTIVE employees using SQL aggregate functions (COUNT, SUM, AVG, MAX, MIN, GROUP BY).")
                .salaryDistribution(distribution)
                .build();
    }

    @Transactional(readOnly = true)
    public List<DepartmentSalaryResponse> getDepartmentWiseSalaries() {
        return employeeRepository.fetchDepartmentWiseAggregates().stream()
                .map(row -> {
                    BigDecimal totalMonthly = toBigDecimal(row[4]);
                    return DepartmentSalaryResponse.builder()
                            .departmentId(((Number) row[0]).longValue())
                            .departmentName((String) row[1])
                            .totalEmployees(row[2] != null ? ((Number) row[2]).longValue() : 0L)
                            .activeEmployees(row[3] != null ? ((Number) row[3]).longValue() : 0L)
                            .totalMonthlyExpenditure(totalMonthly)
                            .estimatedAnnualExpenditure(totalMonthly.multiply(TWELVE).setScale(2, RoundingMode.HALF_UP))
                            .averageMonthlySalary(toBigDecimal(row[5]))
                            .highestMonthlySalary(toBigDecimal(row[6]))
                            .lowestMonthlySalary(toBigDecimal(row[7]))
                            .build();
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> getActiveEmployeeSalaries(Long departmentId) {
        return employeeRepository.findActiveByDepartmentOrderedBySalary(EmploymentStatus.ACTIVE, departmentId)
                .stream()
                .map(employeeMapper::toResponse)
                .toList();
    }

    private List<SalaryBucketResponse> buildDistributionBuckets(List<BigDecimal> salaries) {
        long under40k = 0;
        long from40To60k = 0;
        long from60To80k = 0;
        long from80To100k = 0;
        long above100k = 0;

        BigDecimal b40k = new BigDecimal("40000");
        BigDecimal b60k = new BigDecimal("60000");
        BigDecimal b80k = new BigDecimal("80000");
        BigDecimal b100k = new BigDecimal("100000");

        for (BigDecimal s : salaries) {
            if (s == null) continue;
            if (s.compareTo(b40k) < 0) {
                under40k++;
            } else if (s.compareTo(b60k) < 0) {
                from40To60k++;
            } else if (s.compareTo(b80k) < 0) {
                from60To80k++;
            } else if (s.compareTo(b100k) < 0) {
                from80To100k++;
            } else {
                above100k++;
            }
        }

        List<SalaryBucketResponse> buckets = new ArrayList<>();
        buckets.add(new SalaryBucketResponse("< ₹40k", under40k));
        buckets.add(new SalaryBucketResponse("₹40k–60k", from40To60k));
        buckets.add(new SalaryBucketResponse("₹60k–80k", from60To80k));
        buckets.add(new SalaryBucketResponse("₹80k–1L", from80To100k));
        buckets.add(new SalaryBucketResponse("> ₹1L", above100k));
        return buckets;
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
