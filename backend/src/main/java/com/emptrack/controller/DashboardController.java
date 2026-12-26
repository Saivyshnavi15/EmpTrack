package com.emptrack.controller;

import com.emptrack.dto.DashboardResponse;
import com.emptrack.dto.DepartmentDistributionResponse;
import com.emptrack.dto.EmployeeResponse;
import com.emptrack.dto.JoiningTrendResponse;
import com.emptrack.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Dashboard (Admin)", description = "Database-driven workforce KPIs and chart data")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/statistics")
    @Operation(summary = "Get overall employee, department, and salary statistics")
    public ResponseEntity<DashboardResponse> getStatistics() {
        return ResponseEntity.ok(dashboardService.getStatistics());
    }

    @GetMapping("/recent-employees")
    @Operation(summary = "Get recently added employees")
    public ResponseEntity<List<EmployeeResponse>> getRecentEmployees(
            @RequestParam(defaultValue = "5") int limit
    ) {
        return ResponseEntity.ok(dashboardService.getRecentEmployees(limit));
    }

    @GetMapping("/department-distribution")
    @Operation(summary = "Get employee counts and average salaries grouped by department")
    public ResponseEntity<List<DepartmentDistributionResponse>> getDepartmentDistribution() {
        return ResponseEntity.ok(dashboardService.getDepartmentDistribution());
    }

    @GetMapping("/joining-trends")
    @Operation(summary = "Get monthly employee joining counts")
    public ResponseEntity<List<JoiningTrendResponse>> getJoiningTrends() {
        return ResponseEntity.ok(dashboardService.getJoiningTrends());
    }
}
