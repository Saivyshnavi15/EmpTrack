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
public class DepartmentSalaryResponse {
    private Long departmentId;
    private String departmentName;
    private long totalEmployees;
    private long activeEmployees;
    private BigDecimal totalMonthlyExpenditure;
    private BigDecimal estimatedAnnualExpenditure;
    private BigDecimal averageMonthlySalary;
    private BigDecimal highestMonthlySalary;
    private BigDecimal lowestMonthlySalary;
}
