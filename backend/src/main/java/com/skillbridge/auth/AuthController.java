package com.skillbridge.auth;

import com.skillbridge.auth.AuthDtos.*;
import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Public Client & Freelancer registration, login, OTP, and token lifecycle")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    @Operation(summary = "Register a CLIENT or FREELANCER account (ADMIN blocked)")
    public ResponseEntity<ApiResponse<AuthLoginResponse>> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(authService.register(req), "Account created; verification code issued"));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate CLIENT or FREELANCER user")
    public ResponseEntity<ApiResponse<AuthLoginResponse>> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(ApiResponse.success(authService.login(req), "Signed in successfully"));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Rotate refresh token and issue new access JWT")
    public ResponseEntity<ApiResponse<AuthLoginResponse>> refresh(@Valid @RequestBody RefreshRequest req) {
        return ResponseEntity.ok(ApiResponse.success(authService.refresh(req), "Token refreshed"));
    }

    @PostMapping("/logout")
    @Operation(summary = "Revoke refresh token(s) and end session")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> logout(
            @RequestBody(required = false) LogoutRequest req,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        authService.logout(req, principal != null ? principal.getId() : null);
        return ResponseEntity.ok(ApiResponse.success(Map.of("loggedOut", true), "Signed out cleanly"));
    }

    @PostMapping("/verify-email")
    @Operation(summary = "Verify account email using 6-digit OTP")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyEmail(@Valid @RequestBody OtpVerifyRequest req) {
        authService.verifyEmail(req);
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("verified", true, "message", "Email verified successfully"),
                "Email verified successfully"
        ));
    }

    @PostMapping("/resend-otp")
    @Operation(summary = "Resend email verification OTP")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resendOtp(@Valid @RequestBody EmailOnlyRequest req) {
        authService.resendEmailOtp(req);
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("sent", true, "message", "If the account exists and is unverified, a fresh OTP was dispatched."),
                "Verification code request processed"
        ));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Initiate password reset OTP (disabled for ADMIN)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> forgotPassword(@Valid @RequestBody EmailOnlyRequest req) {
        authService.forgotPassword(req);
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("dispatched", true, "message", "If eligible, recovery instructions were dispatched."),
                "Recovery request processed"
        ));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using valid OTP token (disabled for ADMIN)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        authService.resetPassword(req);
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("reset", true, "message", "Password updated; please sign in again."),
                "Password reset successfully"
        ));
    }
}
