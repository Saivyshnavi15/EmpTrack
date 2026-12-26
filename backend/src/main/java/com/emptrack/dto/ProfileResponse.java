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
public class ProfileResponse {
    private Long userId;
    private String email;
    private Role role;
    private boolean enabled;
    private Long employeeId;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String fullName;
    private String phoneNumber;
    private Gender gender;
    private String departmentName;
    private String designation;
    private BigDecimal salary;
    private LocalDate joiningDate;
    private EmploymentStatus employmentStatus;
    private String address;
    private LocalDateTime accountCreatedAt;
}
