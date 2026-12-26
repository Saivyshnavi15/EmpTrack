package com.emptrack.controller;

import com.emptrack.dto.CreateUserAccountRequest;
import com.emptrack.dto.UpdateUserStatusRequest;
import com.emptrack.dto.UserResponse;
import com.emptrack.security.CustomUserDetails;
import com.emptrack.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "User Accounts (Admin)", description = "Create employee login accounts and toggle account status")
public class UserController {

    private final UserService userService;

    @PostMapping
    @Operation(summary = "Create an EMPLOYEE login account for an existing employee")
    public ResponseEntity<UserResponse> createUserAccount(@Valid @RequestBody CreateUserAccountRequest request) {
        UserResponse created = userService.createEmployeeUserAccount(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Activate or deactivate a user login account")
    public ResponseEntity<UserResponse> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request,
            @AuthenticationPrincipal CustomUserDetails currentAdmin
    ) {
        return ResponseEntity.ok(userService.updateUserStatus(id, request.getEnabled(), currentAdmin));
    }

    @GetMapping
    @Operation(summary = "List all user login accounts (without password hashes)")
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }
}
