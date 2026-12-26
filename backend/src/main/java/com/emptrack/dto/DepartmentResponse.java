package com.emptrack.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class DepartmentResponse {
    private Long id;
    private String departmentName;
    private String description;
    private long employeeCount;
    private long activeEmployeeCount;
    private BigDecimal averageSalary;
    private BigDecimal totalSalaryExpenditure;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<EmployeeResponse> employees;
}
