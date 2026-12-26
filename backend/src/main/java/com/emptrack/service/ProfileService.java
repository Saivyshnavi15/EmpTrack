package com.emptrack.service;

import com.emptrack.dto.ProfileResponse;
import com.emptrack.dto.SalarySummaryResponse;
import com.emptrack.dto.UpdatePhoneRequest;
import com.emptrack.entity.Employee;
import com.emptrack.entity.User;
import com.emptrack.exception.BusinessException;
import com.emptrack.exception.ResourceNotFoundException;
import com.emptrack.repository.EmployeeRepository;
import com.emptrack.repository.UserRepository;
import com.emptrack.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;

    @Transactional(readOnly = true)
    public ProfileResponse getMyProfile(CustomUserDetails principal) {
        User user = userRepository.findByEmailIgnoreCase(principal.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User profile not found."));

        Employee emp = user.getEmployee();
        return ProfileResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .enabled(user.isEnabled())
                .employeeId(emp != null ? emp.getId() : null)
                .employeeCode(emp != null ? emp.getEmployeeCode() : null)
                .firstName(emp != null ? emp.getFirstName() : "System")
                .lastName(emp != null ? emp.getLastName() : "Administrator")
                .fullName(emp != null ? emp.getFullName() : "System Administrator")
                .phoneNumber(emp != null ? emp.getPhoneNumber() : null)
                .gender(emp != null ? emp.getGender() : null)
                .departmentName(emp != null && emp.getDepartment() != null ? emp.getDepartment().getDepartmentName() : "Administration")
                .designation(emp != null ? emp.getDesignation() : "System Administrator")
                .salary(emp != null ? emp.getSalary() : null)
                .joiningDate(emp != null ? emp.getJoiningDate() : null)
                .employmentStatus(emp != null ? emp.getEmploymentStatus() : null)
                .address(emp != null ? emp.getAddress() : null)
                .accountCreatedAt(user.getCreatedAt())
                .build();
    }

    @Transactional
    public ProfileResponse updateMyPhone(CustomUserDetails principal, UpdatePhoneRequest request) {
        User user = userRepository.findByEmailIgnoreCase(principal.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        Employee emp = user.getEmployee();
        if (emp == null) {
            throw new BusinessException("No linked employee profile is associated with this account.");
        }

        emp.setPhoneNumber(request.getPhoneNumber().trim());
        employeeRepository.save(emp);
        return getMyProfile(principal);
    }

    @Transactional(readOnly = true)
    public SalarySummaryResponse getMySalary(CustomUserDetails principal) {
        User user = userRepository.findByEmailIgnoreCase(principal.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        Employee emp = user.getEmployee();
        if (emp == null) {
            throw new BusinessException("Salary details are available only for employee accounts.");
        }

        BigDecimal monthly = EmployeeService.safeScale(emp.getSalary());
        BigDecimal annual = monthly.multiply(BigDecimal.valueOf(12)).setScale(2, RoundingMode.HALF_UP);

        return SalarySummaryResponse.builder()
                .employeeCode(emp.getEmployeeCode())
                .fullName(emp.getFullName())
                .departmentName(emp.getDepartment() != null ? emp.getDepartment().getDepartmentName() : null)
                .designation(emp.getDesignation())
                .monthlySalary(monthly)
                .estimatedAnnualSalary(annual)
                .joiningDate(emp.getJoiningDate())
                .employmentStatus(emp.getEmploymentStatus().name())
                .build();
    }
}
