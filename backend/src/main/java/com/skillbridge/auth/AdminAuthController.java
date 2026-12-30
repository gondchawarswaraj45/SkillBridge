package com.skillbridge.auth;

import com.skillbridge.auth.AuthDtos.AdminLoginRequest;
import com.skillbridge.auth.AuthDtos.AuthLoginResponse;
import com.skillbridge.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Completely isolated Administrator authentication endpoint.
 * Intentionally exposes NO registration, NO forgot-password, and NO password-reset routes.
 */
@RestController
@RequestMapping("/api/v1/admin/auth")
@RequiredArgsConstructor
@Tag(name = "Admin Authentication", description = "Isolated operator login requiring mandatory 2FA OTP")
public class AdminAuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @Operation(summary = "Authenticate pre-provisioned ADMIN operator with mandatory 2FA OTP")
    public ResponseEntity<ApiResponse<AuthLoginResponse>> adminLogin(@Valid @RequestBody AdminLoginRequest req) {
        return ResponseEntity.ok(ApiResponse.success(
                authService.adminLogin(req),
                "Administrator authenticated cleanly"
        ));
    }
}
