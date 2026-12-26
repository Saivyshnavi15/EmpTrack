package com.emptrack.util;

import com.emptrack.dto.EmployeeResponse;
import com.emptrack.dto.UserResponse;
import com.emptrack.entity.Employee;
import com.emptrack.entity.User;
import org.springframework.stereotype.Component;

@Component
public class EmployeeMapper {

    public EmployeeResponse toResponse(Employee employee) {
        User account = employee.getUserAccount();
        return EmployeeResponse.builder()
                .id(employee.getId())
                .employeeCode(employee.getEmployeeCode())
                .firstName(employee.getFirstName())
                .lastName(employee.getLastName())
                .fullName(employee.getFullName())
                .email(employee.getEmail())
                .phoneNumber(employee.getPhoneNumber())
                .gender(employee.getGender())
                .departmentId(employee.getDepartment() != null ? employee.getDepartment().getId() : null)
                .departmentName(employee.getDepartment() != null ? employee.getDepartment().getDepartmentName() : null)
                .designation(employee.getDesignation())
                .salary(employee.getSalary())
                .joiningDate(employee.getJoiningDate())
                .employmentStatus(employee.getEmploymentStatus())
                .address(employee.getAddress())
                .hasUserAccount(account != null)
                .userId(account != null ? account.getId() : null)
                .userRole(account != null ? account.getRole() : null)
                .userEnabled(account != null ? account.isEnabled() : null)
                .createdAt(employee.getCreatedAt())
                .updatedAt(employee.getUpdatedAt())
                .build();
    }

    public UserResponse toUserResponse(User user) {
        Employee emp = user.getEmployee();
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .role(user.getRole())
                .enabled(user.isEnabled())
                .employeeId(emp != null ? emp.getId() : null)
                .employeeCode(emp != null ? emp.getEmployeeCode() : null)
                .employeeName(emp != null ? emp.getFullName() : "Administrator")
                .createdAt(user.getCreatedAt())
                .build();
    }
}
