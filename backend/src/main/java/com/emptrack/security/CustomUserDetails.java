package com.emptrack.security;

import com.emptrack.entity.Employee;
import com.emptrack.entity.Role;
import com.emptrack.entity.User;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

@Getter
public class CustomUserDetails implements UserDetails {

    private final Long userId;
    private final String email;
    private final String password;
    private final Role role;
    private final boolean enabled;
    private final Long employeeId;
    private final String employeeCode;
    private final String fullName;
    private final String departmentName;
    private final String designation;

    public CustomUserDetails(User user) {
        this.userId = user.getId();
        this.email = user.getEmail();
        this.password = user.getPasswordHash();
        this.role = user.getRole();
        this.enabled = user.isEnabled();
        Employee emp = user.getEmployee();
        if (emp != null) {
            this.employeeId = emp.getId();
            this.employeeCode = emp.getEmployeeCode();
            this.fullName = emp.getFullName();
            this.departmentName = emp.getDepartment() != null ? emp.getDepartment().getDepartmentName() : null;
            this.designation = emp.getDesignation();
        } else {
            this.employeeId = null;
            this.employeeCode = null;
            this.fullName = user.getRole() == Role.ADMIN ? "System Administrator" : user.getEmail();
            this.departmentName = null;
            this.designation = user.getRole() == Role.ADMIN ? "Administrator" : null;
        }
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + role.name()));
    }

    @Override
    public String getUsername() {
        return email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return enabled;
    }
}
