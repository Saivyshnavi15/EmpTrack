package com.emptrack.dto;

import com.emptrack.entity.EmploymentStatus;
import com.emptrack.entity.Gender;
import com.emptrack.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeResponse {
    private Long id;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String fullName;
    private String email;
    private String phoneNumber;
    private Gender gender;
    private Long departmentId;
    private String departmentName;
    private String designation;
    private BigDecimal salary;
    private LocalDate joiningDate;
    private EmploymentStatus employmentStatus;
    private String address;

    // Associated login account summary (never includes passwordHash)
    private boolean hasUserAccount;
    private Long userId;
    private Role userRole;
    private Boolean userEnabled;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
