package com.emptrack.service;

import com.emptrack.dto.EmployeeRequest;
import com.emptrack.dto.EmployeeResponse;
import com.emptrack.dto.PageResponse;
import com.emptrack.entity.*;
import com.emptrack.exception.BusinessException;
import com.emptrack.exception.DuplicateResourceException;
import com.emptrack.exception.ResourceNotFoundException;
import com.emptrack.repository.DepartmentRepository;
import com.emptrack.repository.EmployeeCodeSequenceRepository;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.repository.UserRepository;
import com.emptrack.util.CsvExportUtil;
import com.emptrack.util.EmployeeMapper;
import com.emptrack.util.EmployeeSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final EmployeeCodeSequenceRepository sequenceRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmployeeMapper employeeMapper;

    @Transactional
    public EmployeeResponse createEmployee(EmployeeRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("An employee with email '" + email + "' already exists.");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException("A user account with email '" + email + "' already exists.");
        }

        boolean createAccount = Boolean.TRUE.equals(request.getCreateLoginAccount());
        if (createAccount && (request.getAccountPassword() == null || request.getAccountPassword().trim().length() < 8)) {
            throw new BusinessException("Please provide a login password of at least 8 characters when creating an employee account.");
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.getDepartmentId()));

        String employeeCode = generateUniqueEmployeeCode();

        Employee employee = Employee.builder()
                .employeeCode(employeeCode)
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(email)
                .phoneNumber(request.getPhoneNumber().trim())
                .gender(request.getGender())
                .department(department)
                .designation(request.getDesignation().trim())
                .salary(request.getSalary().setScale(2, RoundingMode.HALF_UP))
                .joiningDate(request.getJoiningDate())
                .employmentStatus(request.getEmploymentStatus())
                .address(request.getAddress() != null ? request.getAddress().trim() : null)
                .build();

        Employee saved = employeeRepository.save(employee);

        if (createAccount) {
            User userAccount = User.builder()
                    .email(email)
                    .passwordHash(passwordEncoder.encode(request.getAccountPassword().trim()))
                    .role(Role.EMPLOYEE)
                    .enabled(saved.getEmploymentStatus() == EmploymentStatus.ACTIVE)
                    .employee(saved)
                    .build();
            User savedUser = userRepository.save(userAccount);
            saved.setUserAccount(savedUser);
        }

        return employeeMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<EmployeeResponse> getEmployees(
            String search,
            Long departmentId,
            EmploymentStatus status,
            String sortBy,
            String sortDir,
            int page,
            int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Sort sort = buildSort(sortBy, sortDir);
        Pageable pageable = PageRequest.of(safePage, safeSize, sort);

        Specification<Employee> spec = EmployeeSpecification.filter(search, departmentId, status);
        Page<Employee> result = employeeRepository.findAll(spec, pageable);

        List<EmployeeResponse> content = result.getContent().stream()
                .map(employeeMapper::toResponse)
                .toList();

        return PageResponse.<EmployeeResponse>builder()
                .content(content)
                .page(result.getNumber())
                .size(result.getSize())
                .totalElements(result.getTotalElements())
                .totalPages(result.getTotalPages())
                .first(result.isFirst())
                .last(result.isLast())
                .build();
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getEmployeeById(Long id) {
        Employee employee = employeeRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return employeeMapper.toResponse(employee);
    }

    @Transactional
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {
        Employee employee = employeeRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        String newEmail = request.getEmail().trim().toLowerCase();
        boolean emailChanged = !employee.getEmail().equalsIgnoreCase(newEmail);

        if (emailChanged) {
            if (employeeRepository.existsByEmailIgnoreCaseAndIdNot(newEmail, id)) {
                throw new DuplicateResourceException("Another employee already uses email '" + newEmail + "'.");
            }
            User existingWithNewEmail = userRepository.findByEmailIgnoreCase(newEmail).orElse(null);
            if (existingWithNewEmail != null &&
                    (employee.getUserAccount() == null || !existingWithNewEmail.getId().equals(employee.getUserAccount().getId()))) {
                throw new DuplicateResourceException("Another user account already uses email '" + newEmail + "'.");
            }
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + request.getDepartmentId()));

        employee.setFirstName(request.getFirstName().trim());
        employee.setLastName(request.getLastName().trim());
        employee.setEmail(newEmail);
        employee.setPhoneNumber(request.getPhoneNumber().trim());
        employee.setGender(request.getGender());
        employee.setDepartment(department);
        employee.setDesignation(request.getDesignation().trim());
        employee.setSalary(request.getSalary().setScale(2, RoundingMode.HALF_UP));
        employee.setJoiningDate(request.getJoiningDate());
        employee.setEmploymentStatus(request.getEmploymentStatus());
        employee.setAddress(request.getAddress() != null ? request.getAddress().trim() : null);

        // Keep linked login email synchronized
        if (emailChanged && employee.getUserAccount() != null) {
            User linkedUser = employee.getUserAccount();
            linkedUser.setEmail(newEmail);
            userRepository.save(linkedUser);
        }

        Employee updated = employeeRepository.save(employee);
        return employeeMapper.toResponse(updated);
    }

    @Transactional
    public void deleteEmployee(Long id) {
        Employee employee = employeeRepository.findWithDetailsById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        // Linked User account is deleted cleanly via JPA cascade/orphanRemoval and FK ON DELETE CASCADE
        employeeRepository.delete(employee);
    }

    @Transactional(readOnly = true)
    public byte[] exportEmployeesCsv(
            String search,
            Long departmentId,
            EmploymentStatus status,
            String sortBy,
            String sortDir
    ) {
        Sort sort = buildSort(sortBy, sortDir);
        Specification<Employee> spec = EmployeeSpecification.filter(search, departmentId, status);
        List<EmployeeResponse> employees = employeeRepository.findAll(spec, sort).stream()
                .map(employeeMapper::toResponse)
                .toList();
        return CsvExportUtil.employeesToCsv(employees);
    }

    private Sort buildSort(String sortBy, String sortDir) {
        Sort.Direction direction = "asc".equalsIgnoreCase(sortDir) ? Sort.Direction.ASC : Sort.Direction.DESC;
        String field = (sortBy == null) ? "createdAt" : sortBy.trim();

        return switch (field) {
            case "salary" -> Sort.by(direction, "salary").and(Sort.by(Sort.Direction.ASC, "id"));
            case "joiningDate" -> Sort.by(direction, "joiningDate").and(Sort.by(Sort.Direction.ASC, "id"));
            case "name" -> Sort.by(direction, "firstName").and(Sort.by(direction, "lastName"));
            case "employeeCode" -> Sort.by(direction, "employeeCode");
            default -> Sort.by(direction, "createdAt").and(Sort.by(direction, "id"));
        };
    }

    /**
     * Generates a unique employee code (EMP001, EMP002, ...) safely even after
     * deletions and under concurrent requests using a pessimistic row lock.
     */
    private String generateUniqueEmployeeCode() {
        EmployeeCodeSequence sequence = sequenceRepository
                .findByIdForUpdate(EmployeeCodeSequence.SINGLETON_ID)
                .orElseGet(() -> sequenceRepository.save(
                        new EmployeeCodeSequence(EmployeeCodeSequence.SINGLETON_ID, 1L)
                ));

        long nextVal = sequence.getNextVal() != null ? sequence.getNextVal() : 1L;
        String candidate = formatCode(nextVal);
        while (employeeRepository.existsByEmployeeCode(candidate)) {
            nextVal++;
            candidate = formatCode(nextVal);
        }

        sequence.setNextVal(nextVal + 1);
        sequenceRepository.save(sequence);
        return candidate;
    }

    private String formatCode(long value) {
        return String.format("EMP%03d", value);
    }

    public static BigDecimal safeScale(BigDecimal value) {
        return value == null ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP) : value.setScale(2, RoundingMode.HALF_UP);
    }
}
