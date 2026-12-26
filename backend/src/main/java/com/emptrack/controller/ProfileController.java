package com.emptrack.controller;

import com.emptrack.dto.ProfileResponse;
import com.emptrack.dto.SalarySummaryResponse;
import com.emptrack.dto.UpdatePhoneRequest;
import com.emptrack.security.CustomUserDetails;
import com.emptrack.service.ProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@Tag(name = "Self-Service Profile", description = "Authenticated user's own profile, phone update, and salary view")
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping("/me")
    @Operation(summary = "Get authenticated user's own profile")
    public ResponseEntity<ProfileResponse> getMyProfile(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(profileService.getMyProfile(principal));
    }

    @PutMapping("/me/phone")
    @Operation(summary = "Update authenticated employee's own phone number")
    public ResponseEntity<ProfileResponse> updateMyPhone(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody UpdatePhoneRequest request
    ) {
        return ResponseEntity.ok(profileService.updateMyPhone(principal, request));
    }

    @GetMapping("/me/salary")
    @Operation(summary = "Get authenticated employee's own salary summary")
    public ResponseEntity<SalarySummaryResponse> getMySalary(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(profileService.getMySalary(principal));
    }
}
