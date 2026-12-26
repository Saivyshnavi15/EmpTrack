package com.emptrack.controller;

import com.emptrack.dto.ChangePasswordRequest;
import com.emptrack.dto.LoginRequest;
import com.emptrack.dto.LoginResponse;
import com.emptrack.dto.MessageResponse;
import com.emptrack.security.CookieUtil;
import com.emptrack.security.CustomUserDetails;
import com.emptrack.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Login, logout, session check, CSRF token, and password change")
public class AuthController {

    private final AuthService authService;
    private final CookieUtil cookieUtil;

    @GetMapping("/csrf")
    @Operation(summary = "Fetch CSRF token and initialize XSRF-TOKEN cookie")
    public ResponseEntity<Map<String, String>> getCsrfToken(CsrfToken csrfToken) {
        return ResponseEntity.ok(Map.of(
                "headerName", csrfToken.getHeaderName(),
                "parameterName", csrfToken.getParameterName(),
                "token", csrfToken.getToken()
        ));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user and set HttpOnly JWT cookie")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response
    ) {
        AuthService.AuthResult result = authService.login(request);
        ResponseCookie cookie = cookieUtil.createAuthCookie(result.jwtToken());
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        return ResponseEntity.ok(result.user());
    }

    @PostMapping("/logout")
    @Operation(summary = "Clear HttpOnly JWT authentication cookie")
    public ResponseEntity<MessageResponse> logout(HttpServletResponse response) {
        ResponseCookie cleared = cookieUtil.clearAuthCookie();
        response.addHeader(HttpHeaders.SET_COOKIE, cleared.toString());
        return ResponseEntity.ok(new MessageResponse("Signed out successfully."));
    }

    @GetMapping("/me")
    @Operation(summary = "Get currently authenticated user details")
    public ResponseEntity<LoginResponse> getCurrentUser(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(authService.getCurrentUser(principal));
    }

    @PutMapping("/change-password")
    @Operation(summary = "Change the authenticated user's password")
    public ResponseEntity<MessageResponse> changePassword(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        authService.changePassword(principal, request);
        return ResponseEntity.ok(new MessageResponse("Password changed successfully."));
    }
}
