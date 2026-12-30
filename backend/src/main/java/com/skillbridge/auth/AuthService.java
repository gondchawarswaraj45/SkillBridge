package com.skillbridge.auth;

import com.skillbridge.auth.AuthDtos.*;
import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ConflictException;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.UnauthorizedException;
import com.skillbridge.governance.AuditLogService;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.JwtService;
import com.skillbridge.security.RefreshTokenService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RefreshTokenService refreshTokenService;
    private final OtpService otpService;
    private final AuditLogService auditLogService;

    @Transactional
    public AuthLoginResponse register(RegisterRequest req) {
        if (req.role() == null || req.role() == UserRole.ADMIN) {
            throw new ForbiddenException("Public registration only allows CLIENT or FREELANCER accounts");
        }
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists");
        }

        String[] parts = req.fullName().trim().split("\\s+", 2);
        String first = parts[0];
        String last = parts.length > 1 ? parts[1] : first;

        User user = userRepository.save(User.builder()
                .firstName(first)
                .lastName(last)
                .fullName(req.fullName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(req.role())
                .accountStatus(AccountStatus.PENDING_VERIFICATION)
                .emailVerified(false)
                .identityVerified(false)
                .twoFactorEnabled(false)
                .onboardingCompleted(false)
                .build());

        otpService.issueOtp(user, email, OtpPurpose.EMAIL_VERIFY, 15);
        auditLogService.record(user, "USER_REGISTERED", "User:" + user.getId(), "Created " + user.getRole() + " account");
        return buildTokenResponse(user);
    }

    @Transactional
    public AuthLoginResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        if (user.getRole() == UserRole.ADMIN) {
            throw new ForbiddenException("Administrators must sign in through the dedicated admin endpoint");
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid email or password");
        }
        if (user.getAccountStatus() == AccountStatus.SUSPENDED) {
            throw new ForbiddenException("This account is suspended. Please contact support.");
        }

        return buildTokenResponse(user);
    }

    @Transactional
    public AuthLoginResponse adminLogin(AdminLoginRequest req) {
        String email = req.identifier().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid administrator credentials"));

        if (user.getRole() != UserRole.ADMIN) {
            throw new ForbiddenException("Access denied: administrator account required");
        }
        if (user.getAccountStatus() == AccountStatus.SUSPENDED) {
            throw new ForbiddenException("Administrator account is disabled");
        }
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid administrator credentials");
        }

        // Mandatory 2FA OTP verification for isolated admin login
        otpService.verifyAndConsume(email, req.otpCode(), OtpPurpose.ADMIN_2FA);
        auditLogService.record(user, "ADMIN_LOGIN", "AdminConsole", "Authenticated via isolated 2FA endpoint");
        return buildTokenResponse(user);
    }

    @Transactional
    public AuthLoginResponse refresh(RefreshRequest req) {
        var rotated = refreshTokenService.rotate(req.refreshToken());
        String accessToken = jwtService.generateAccessToken(rotated.user());
        return new AuthLoginResponse(
                accessToken,
                rotated.newRefreshToken(),
                "Bearer",
                jwtService.getAccessExpirationMs() / 1000,
                AuthUserResponse.from(rotated.user())
        );
    }

    @Transactional
    public void logout(LogoutRequest req, Long currentUserId) {
        if (req != null && req.refreshToken() != null && !req.refreshToken().isBlank()) {
            refreshTokenService.revokeToken(req.refreshToken());
        } else if (currentUserId != null) {
            refreshTokenService.revokeAllForUser(currentUserId);
        }
    }

    @Transactional
    public void verifyEmail(OtpVerifyRequest req) {
        String email = req.email().trim().toLowerCase();
        otpService.verifyAndConsume(email, req.otp(), OtpPurpose.EMAIL_VERIFY);
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("Account not found"));
        user.setEmailVerified(true);
        if (user.getAccountStatus() == AccountStatus.PENDING_VERIFICATION) {
            user.setAccountStatus(AccountStatus.ACTIVE);
        }
        userRepository.save(user);
    }

    @Transactional
    public void resendEmailOtp(EmailOnlyRequest req) {
        String email = req.email().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(email).ifPresent(user -> {
            if (user.getRole() != UserRole.ADMIN && !user.isEmailVerified()) {
                otpService.issueOtp(user, email, OtpPurpose.EMAIL_VERIFY, 15);
            }
        });
    }

    @Transactional
    public void forgotPassword(EmailOnlyRequest req) {
        String email = req.email().trim().toLowerCase();
        // Public self-service password reset explicitly skips ADMIN accounts
        userRepository.findByEmailIgnoreCase(email).ifPresent(user -> {
            if (user.getRole() != UserRole.ADMIN) {
                otpService.issueOtp(user, email, OtpPurpose.PASSWORD_RESET, 15);
            }
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        String email = req.email().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset code"));
        if (user.getRole() == UserRole.ADMIN) {
            throw new ForbiddenException("Password reset is disabled for administrator accounts");
        }
        otpService.verifyAndConsume(email, req.token(), OtpPurpose.PASSWORD_RESET);
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
        refreshTokenService.revokeAllForUser(user.getId());
        auditLogService.record(user, "PASSWORD_RESET", "User:" + user.getId(), "Password updated and active sessions revoked");
    }

    private AuthLoginResponse buildTokenResponse(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String refreshToken = refreshTokenService.issueToken(user);
        return new AuthLoginResponse(
                accessToken,
                refreshToken,
                "Bearer",
                jwtService.getAccessExpirationMs() / 1000,
                AuthUserResponse.from(user)
        );
    }
}
