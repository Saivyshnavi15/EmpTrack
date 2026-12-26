package com.emptrack.controller;

import com.emptrack.dto.DepartmentSalaryResponse;
import com.emptrack.dto.EmployeeResponse;
import com.emptrack.dto.SalaryStatisticsResponse;
import com.emptrack.service.SalaryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/salaries")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Salary Analytics (Admin)", description = "Payroll aggregations, department breakdown, and distribution")
public class SalaryController {

    private final SalaryService salaryService;

    @GetMapping("/statistics")
    @Operation(summary = "Get aggregate salary statistics for active employees")
    public ResponseEntity<SalaryStatisticsResponse> getSalaryStatistics() {
        return ResponseEntity.ok(salaryService.getSalaryStatistics());
    }

    @GetMapping("/department-wise")
    @Operation(summary = "Get department-wise salary expenditure and averages")
    public ResponseEntity<List<DepartmentSalaryResponse>> getDepartmentWiseSalaries() {
        return ResponseEntity.ok(salaryService.getDepartmentWiseSalaries());
    }

    @GetMapping("/employees")
    @Operation(summary = "List active employee salaries with optional department filter")
    public ResponseEntity<List<EmployeeResponse>> getActiveEmployeeSalaries(
            @RequestParam(required = false) Long departmentId
    ) {
        return ResponseEntity.ok(salaryService.getActiveEmployeeSalaries(departmentId));
    }
}
