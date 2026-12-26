package com.emptrack.service;

import com.emptrack.dto.SalaryStatisticsResponse;
import com.emptrack.entity.EmploymentStatus;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.util.EmployeeMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SalaryServiceTest {

    @Mock private EmployeeRepository employeeRepository;
    @Spy  private EmployeeMapper employeeMapper = new EmployeeMapper();

    @InjectMocks
    private SalaryService salaryService;

    @Test
    void getSalaryStatistics_computesBigDecimalTotalsAndDistribution() {
        when(employeeRepository.countByEmploymentStatus(EmploymentStatus.ACTIVE)).thenReturn(3L);
        when(employeeRepository.sumSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(new BigDecimal("215000.00"));
        when(employeeRepository.avgSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(71666.6667);
        when(employeeRepository.maxSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(new BigDecimal("110000.00"));
        when(employeeRepository.minSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(new BigDecimal("35000.00"));
        when(employeeRepository.findSalariesByStatus(EmploymentStatus.ACTIVE)).thenReturn(List.of(
                new BigDecimal("35000.00"),
                new BigDecimal("70000.00"),
                new BigDecimal("110000.00")
        ));

        SalaryStatisticsResponse res = salaryService.getSalaryStatistics();

        assertThat(res.getActiveEmployeeCount()).isEqualTo(3);
        assertThat(res.getTotalMonthlyExpenditure()).isEqualByComparingTo("215000.00");
        assertThat(res.getEstimatedAnnualExpenditure()).isEqualByComparingTo("2580000.00");
        assertThat(res.getAverageMonthlySalary()).isEqualByComparingTo("71666.67");
        assertThat(res.getHighestMonthlySalary()).isEqualByComparingTo("110000.00");
        assertThat(res.getLowestMonthlySalary()).isEqualByComparingTo("35000.00");
        assertThat(res.getSalaryDistribution()).hasSize(5);
        assertThat(res.getSalaryDistribution().get(0).getCount()).isEqualTo(1); // < 40k
        assertThat(res.getSalaryDistribution().get(2).getCount()).isEqualTo(1); // 60k-80k
        assertThat(res.getSalaryDistribution().get(4).getCount()).isEqualTo(1); // > 1L
    }

    @Test
    void getSalaryStatistics_handlesEmptyDatabaseSafely() {
        when(employeeRepository.countByEmploymentStatus(EmploymentStatus.ACTIVE)).thenReturn(0L);
        when(employeeRepository.sumSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(BigDecimal.ZERO);
        when(employeeRepository.avgSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(null);
        when(employeeRepository.maxSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(null);
        when(employeeRepository.minSalaryByStatus(EmploymentStatus.ACTIVE)).thenReturn(null);
        when(employeeRepository.findSalariesByStatus(EmploymentStatus.ACTIVE)).thenReturn(List.of());

        SalaryStatisticsResponse res = salaryService.getSalaryStatistics();

        assertThat(res.getActiveEmployeeCount()).isZero();
        assertThat(res.getTotalMonthlyExpenditure()).isEqualByComparingTo("0.00");
        assertThat(res.getEstimatedAnnualExpenditure()).isEqualByComparingTo("0.00");
        assertThat(res.getAverageMonthlySalary()).isEqualByComparingTo("0.00");
    }
}
