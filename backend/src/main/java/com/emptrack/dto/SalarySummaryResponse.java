package com.emptrack.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SalarySummaryResponse {
    private String employeeCode;
    private String fullName;
    private String departmentName;
    private String designation;
    private BigDecimal monthlySalary;
    private BigDecimal estimatedAnnualSalary;
    private LocalDate joiningDate;
    private String employmentStatus;
}
