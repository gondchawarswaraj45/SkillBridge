package com.skillbridge.auth;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password,
            UserRole preferredRole
    ) {}

    public record RegisterRequest(
            @NotBlank @Size(min = 2, max = 160) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 8, max = 128) String password,
            UserRole role
    ) {}

    public record AdminLoginRequest(
            @NotBlank String identifier,
            @NotBlank String password,
            @NotBlank String otpCode
    ) {}

    public record RefreshRequest(@NotBlank String refreshToken) {}

    public record LogoutRequest(String refreshToken) {}

    public record OtpVerifyRequest(
            @NotBlank @Email String email,
            @NotBlank String otp
    ) {}

    public record EmailOnlyRequest(@NotBlank @Email String email) {}

    public record ResetPasswordRequest(
            @NotBlank @Email String email,
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 128) String newPassword
    ) {}

    public record AuthUserResponse(
            Long id,
            String firstName,
            String lastName,
            String fullName,
            String email,
            UserRole role,
            AccountStatus accountStatus,
            boolean emailVerified,
            boolean identityVerified,
            boolean twoFactorEnabled,
            boolean onboardingCompleted,
            String avatarUrl
    ) {
        public static AuthUserResponse from(User u) {
            return new AuthUserResponse(
                    u.getId(),
                    u.getFirstName(),
                    u.getLastName(),
                    u.getFullName(),
                    u.getEmail(),
                    u.getRole(),
                    u.getAccountStatus(),
                    u.isEmailVerified(),
                    u.isIdentityVerified(),
                    u.isTwoFactorEnabled(),
                    u.isOnboardingCompleted(),
                    u.getAvatarUrl()
            );
        }
    }

    public record AuthLoginResponse(
            String accessToken,
            String refreshToken,
            String tokenType,
            long expiresIn,
            AuthUserResponse user
    ) {}
}
