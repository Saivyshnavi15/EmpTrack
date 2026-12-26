package com.emptrack.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalaryStatisticsResponse {
    private long activeEmployeeCount;
    private BigDecimal totalMonthlyExpenditure;
    private BigDecimal estimatedAnnualExpenditure;
    private BigDecimal averageMonthlySalary;
    private BigDecimal highestMonthlySalary;
    private BigDecimal lowestMonthlySalary;
    private String calculationNote;
    private List<SalaryBucketResponse> salaryDistribution;
}
