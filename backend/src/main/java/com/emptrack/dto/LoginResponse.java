package com.emptrack.dto;

import com.emptrack.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private Long userId;
    private String email;
    private Role role;
    private boolean enabled;
    private Long employeeId;
    private String employeeCode;
    private String fullName;
    private String departmentName;
    private String designation;
}
