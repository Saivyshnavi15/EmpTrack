package com.emptrack.service;

import com.emptrack.dto.DepartmentRequest;
import com.emptrack.dto.DepartmentResponse;
import com.emptrack.entity.Department;
import com.emptrack.exception.BusinessException;
import com.emptrack.exception.DuplicateResourceException;
import com.emptrack.repository.DepartmentRepository;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.util.EmployeeMapper;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DepartmentServiceTest {

    @Mock private DepartmentRepository departmentRepository;
    @Mock private EmployeeRepository employeeRepository;
    @Spy  private EmployeeMapper employeeMapper = new EmployeeMapper();

    @InjectMocks
    private DepartmentService departmentService;

    @Test
    void createDepartment_savesSuccessfully() {
        DepartmentRequest req = new DepartmentRequest("Research", "R&D team");
        when(departmentRepository.existsByDepartmentNameIgnoreCase("Research")).thenReturn(false);
        when(departmentRepository.save(any(Department.class))).thenAnswer(inv -> {
            Department d = inv.getArgument(0);
            d.setId(7L);
            return d;
        });

        DepartmentResponse res = departmentService.createDepartment(req);
        assertThat(res.getId()).isEqualTo(7L);
        assertThat(res.getDepartmentName()).isEqualTo("Research");
        assertThat(res.getEmployeeCount()).isZero();
    }

    @Test
    void createDepartment_duplicateNameThrowsConflict() {
        DepartmentRequest req = new DepartmentRequest("Finance", "Duplicate");
        when(departmentRepository.existsByDepartmentNameIgnoreCase("Finance")).thenReturn(true);

        assertThatThrownBy(() -> departmentService.createDepartment(req))
                .isInstanceOf(DuplicateResourceException.class);
    }

    @Test
    void deleteDepartment_blockedWhenEmployeesExist() {
        Department dept = Department.builder().id(1L).departmentName("IT").build();
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(dept));
        when(employeeRepository.countByDepartmentId(1L)).thenReturn(3L);

        assertThatThrownBy(() -> departmentService.deleteDepartment(1L))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("3 employee(s)");

        verify(departmentRepository, never()).delete(any());
    }

    @Test
    void deleteDepartment_succeedsWhenEmpty() {
        Department dept = Department.builder().id(2L).departmentName("Unused").build();
        when(departmentRepository.findById(2L)).thenReturn(Optional.of(dept));
        when(employeeRepository.countByDepartmentId(2L)).thenReturn(0L);

        departmentService.deleteDepartment(2L);

        verify(departmentRepository).delete(dept);
    }
}
