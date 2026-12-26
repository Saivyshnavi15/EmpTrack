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
public class DepartmentDistributionResponse {
    private Long departmentId;
    private String departmentName;
    private long employeeCount;
    private long activeEmployeeCount;
    private BigDecimal averageSalary;
    private BigDecimal totalSalaryExpenditure;
}
