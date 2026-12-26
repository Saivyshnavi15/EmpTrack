package com.emptrack.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private long totalEmployees;
    private long activeEmployees;
    private long inactiveEmployees;
    private long totalDepartments;
    private BigDecimal averageMonthlySalary;
    private BigDecimal totalMonthlySalaryExpenditure;
    private BigDecimal highestSalary;
    private BigDecimal lowestSalary;
}
