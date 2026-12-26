package com.emptrack.dto;

import com.emptrack.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String email;
    private Role role;
    private boolean enabled;
    private Long employeeId;
    private String employeeCode;
    private String employeeName;
    private LocalDateTime createdAt;
}
