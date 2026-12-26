package com.emptrack.service;

import com.emptrack.dto.ChangePasswordRequest;
import com.emptrack.dto.LoginRequest;
import com.emptrack.dto.LoginResponse;
import com.emptrack.entity.User;
import com.emptrack.exception.BusinessException;
import com.emptrack.exception.ResourceNotFoundException;
import com.emptrack.repository.UserRepository;
import com.emptrack.security.CustomUserDetails;
import com.emptrack.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public record AuthResult(String jwtToken, LoginResponse user) {
    }

    public AuthResult login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        CustomUserDetails principal = (CustomUserDetails) authentication.getPrincipal();
        String token = jwtService.generateToken(principal);
        return new AuthResult(token, toLoginResponse(principal));
    }

    public LoginResponse getCurrentUser(CustomUserDetails principal) {
        return toLoginResponse(principal);
    }

    @Transactional
    public void changePassword(CustomUserDetails principal, ChangePasswordRequest request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new BusinessException("New password and confirm password do not match.");
        }

        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BusinessException("Current password is incorrect.");
        }

        if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {
            throw new BusinessException("New password must be different from your current password.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private LoginResponse toLoginResponse(CustomUserDetails principal) {
        return LoginResponse.builder()
                .userId(principal.getUserId())
                .email(principal.getEmail())
                .role(principal.getRole())
                .enabled(principal.isEnabled())
                .employeeId(principal.getEmployeeId())
                .employeeCode(principal.getEmployeeCode())
                .fullName(principal.getFullName())
                .departmentName(principal.getDepartmentName())
                .designation(principal.getDesignation())
                .build();
    }
}
