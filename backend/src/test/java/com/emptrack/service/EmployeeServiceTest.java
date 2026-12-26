package com.emptrack.service;

import com.emptrack.dto.EmployeeRequest;
import com.emptrack.dto.EmployeeResponse;
import com.emptrack.entity.*;
import com.emptrack.exception.BusinessException;
import com.emptrack.exception.DuplicateResourceException;
import com.emptrack.exception.ResourceNotFoundException;
import com.emptrack.repository.DepartmentRepository;
import com.emptrack.repository.EmployeeCodeSequenceRepository;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.repository.UserRepository;
import com.emptrack.util.EmployeeMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock private EmployeeRepository employeeRepository;
    @Mock private DepartmentRepository departmentRepository;
    @Mock private UserRepository userRepository;
    @Mock private EmployeeCodeSequenceRepository sequenceRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Spy  private EmployeeMapper employeeMapper = new EmployeeMapper();

    @InjectMocks
    private EmployeeService employeeService;

    private Department itDept;
    private EmployeeRequest validRequest;

    @BeforeEach
    void setUp() {
        itDept = Department.builder().id(1L).departmentName("Information Technology").build();
        validRequest = EmployeeRequest.builder()
                .firstName("Aarav")
                .lastName("Sharma")
                .email("aarav@emptrack.example")
                .phoneNumber("9876543210")
                .gender(Gender.MALE)
                .departmentId(1L)
                .designation("Software Engineer")
                .salary(new BigDecimal("75000.00"))
                .joiningDate(LocalDate.of(2024, 5, 1))
                .employmentStatus(EmploymentStatus.ACTIVE)
                .address("Hyderabad")
                .build();
    }

    @Test
    void createEmployee_generatesUniqueCodeAndSaves() {
        EmployeeCodeSequence seq = new EmployeeCodeSequence(1L, 5L);
        when(employeeRepository.existsByEmailIgnoreCase("aarav@emptrack.example")).thenReturn(false);
        when(userRepository.existsByEmailIgnoreCase("aarav@emptrack.example")).thenReturn(false);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(itDept));
        when(sequenceRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(seq));
        when(employeeRepository.existsByEmployeeCode("EMP005")).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenAnswer(inv -> {
            Employee e = inv.getArgument(0);
            e.setId(10L);
            return e;
        });

        EmployeeResponse response = employeeService.createEmployee(validRequest);

        assertThat(response.getId()).isEqualTo(10L);
        assertThat(response.getEmployeeCode()).isEqualTo("EMP005");
        assertThat(response.getDepartmentName()).isEqualTo("Information Technology");
        assertThat(seq.getNextVal()).isEqualTo(6L);
        verify(sequenceRepository).save(seq);
    }

    @Test
    void createEmployee_skipsExistingEmployeeCodes() {
        EmployeeCodeSequence seq = new EmployeeCodeSequence(1L, 1L);
        when(employeeRepository.existsByEmailIgnoreCase(anyString())).thenReturn(false);
        when(userRepository.existsByEmailIgnoreCase(anyString())).thenReturn(false);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(itDept));
        when(sequenceRepository.findByIdForUpdate(1L)).thenReturn(Optional.of(seq));
        when(employeeRepository.existsByEmployeeCode("EMP001")).thenReturn(true);
        when(employeeRepository.existsByEmployeeCode("EMP002")).thenReturn(false);
        when(employeeRepository.save(any(Employee.class))).thenAnswer(inv -> inv.getArgument(0));

        EmployeeResponse response = employeeService.createEmployee(validRequest);

        assertThat(response.getEmployeeCode()).isEqualTo("EMP002");
        assertThat(seq.getNextVal()).isEqualTo(3L);
    }

    @Test
    void createEmployee_duplicateEmailThrowsConflict() {
        when(employeeRepository.existsByEmailIgnoreCase("aarav@emptrack.example")).thenReturn(true);

        assertThatThrownBy(() -> employeeService.createEmployee(validRequest))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("already exists");

        verify(employeeRepository, never()).save(any());
    }

    @Test
    void createEmployee_withLoginAccountRequiresPassword() {
        validRequest.setCreateLoginAccount(true);
        validRequest.setAccountPassword("short");
        when(employeeRepository.existsByEmailIgnoreCase(anyString())).thenReturn(false);
        when(userRepository.existsByEmailIgnoreCase(anyString())).thenReturn(false);

        assertThatThrownBy(() -> employeeService.createEmployee(validRequest))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("at least 8 characters");
    }

    @Test
    void updateEmployee_syncsLinkedUserEmail() {
        User linkedUser = User.builder().id(99L).email("old@emptrack.example").role(Role.EMPLOYEE).enabled(true).build();
        Employee existing = Employee.builder()
                .id(10L)
                .employeeCode("EMP010")
                .firstName("Aarav")
                .lastName("Sharma")
                .email("old@emptrack.example")
                .phoneNumber("9876543210")
                .department(itDept)
                .designation("Developer")
                .salary(new BigDecimal("60000.00"))
                .joiningDate(LocalDate.of(2024, 1, 10))
                .employmentStatus(EmploymentStatus.ACTIVE)
                .userAccount(linkedUser)
                .build();

        validRequest.setEmail("new@emptrack.example");
        when(employeeRepository.findWithDetailsById(10L)).thenReturn(Optional.of(existing));
        when(employeeRepository.existsByEmailIgnoreCaseAndIdNot("new@emptrack.example", 10L)).thenReturn(false);
        when(userRepository.findByEmailIgnoreCase("new@emptrack.example")).thenReturn(Optional.empty());
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(itDept));
        when(employeeRepository.save(any(Employee.class))).thenAnswer(inv -> inv.getArgument(0));

        EmployeeResponse res = employeeService.updateEmployee(10L, validRequest);

        assertThat(res.getEmail()).isEqualTo("new@emptrack.example");
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());
        assertThat(userCaptor.getValue().getEmail()).isEqualTo("new@emptrack.example");
    }

    @Test
    void deleteEmployee_notFoundThrowsException() {
        when(employeeRepository.findWithDetailsById(404L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> employeeService.deleteEmployee(404L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
