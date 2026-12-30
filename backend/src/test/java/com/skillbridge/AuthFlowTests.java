package com.skillbridge;

import com.skillbridge.auth.AuthDtos.*;
import com.skillbridge.auth.AuthService;
import com.skillbridge.auth.OtpService;
import com.skillbridge.entity.*;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.UnauthorizedException;
import com.skillbridge.repository.OtpVerificationRepository;
import com.skillbridge.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class AuthFlowTests {

    @Autowired private AuthService authService;
    @Autowired private OtpService otpService;
    @Autowired private UserRepository userRepository;
    @Autowired private OtpVerificationRepository otpRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Test
    void registerVerifyLoginAndPasswordResetWork() {
        var reg = authService.register(new RegisterRequest(
                "Aarav Joshi", "aarav@skillbridge.test", "StrongPass1", UserRole.FREELANCER));
        assertNotNull(reg.accessToken());
        assertNotNull(reg.refreshToken());
        assertEquals(AccountStatus.PENDING_VERIFICATION, reg.user().accountStatus());

        String otp = otpRepository
                .findTopByEmailIgnoreCaseAndPurposeAndConsumedFalseOrderByCreatedAtDesc("aarav@skillbridge.test", OtpPurpose.EMAIL_VERIFY)
                .orElseThrow()
                .getOtpCode();
        authService.verifyEmail(new OtpVerifyRequest("aarav@skillbridge.test", otp));

        var verified = userRepository.findByEmailIgnoreCase("aarav@skillbridge.test").orElseThrow();
        assertTrue(verified.isEmailVerified());
        assertEquals(AccountStatus.ACTIVE, verified.getAccountStatus());

        // Reset password
        authService.forgotPassword(new EmailOnlyRequest("aarav@skillbridge.test"));
        String resetOtp = otpRepository
                .findTopByEmailIgnoreCaseAndPurposeAndConsumedFalseOrderByCreatedAtDesc("aarav@skillbridge.test", OtpPurpose.PASSWORD_RESET)
                .orElseThrow()
                .getOtpCode();
        authService.resetPassword(new ResetPasswordRequest("aarav@skillbridge.test", resetOtp, "NewPass999"));

        assertThrows(UnauthorizedException.class, () ->
                authService.login(new LoginRequest("aarav@skillbridge.test", "StrongPass1", UserRole.FREELANCER)));
        var reLogin = authService.login(new LoginRequest("aarav@skillbridge.test", "NewPass999", UserRole.FREELANCER));
        assertNotNull(reLogin.accessToken());
    }

    @Test
    void adminRegistrationAndPublicLoginAndPasswordResetAreBlocked() {
        assertThrows(ForbiddenException.class, () ->
                authService.register(new RegisterRequest("Bad Actor", "bad@skillbridge.test", "StrongPass1", UserRole.ADMIN)));

        User admin = userRepository.save(User.builder()
                .firstName("Root")
                .lastName("Admin")
                .fullName("Root Admin")
                .email("root.admin@skillbridge.test")
                .passwordHash(passwordEncoder.encode("AdminSecret1"))
                .role(UserRole.ADMIN)
                .accountStatus(AccountStatus.ACTIVE)
                .emailVerified(true)
                .twoFactorEnabled(true)
                .build());

        assertThrows(ForbiddenException.class, () ->
                authService.login(new LoginRequest(admin.getEmail(), "AdminSecret1", UserRole.ADMIN)));

        // Forgot password silently skips ADMIN; reset explicitly forbids ADMIN
        authService.forgotPassword(new EmailOnlyRequest(admin.getEmail()));
        assertTrue(otpRepository
                .findTopByEmailIgnoreCaseAndPurposeAndConsumedFalseOrderByCreatedAtDesc(admin.getEmail(), OtpPurpose.PASSWORD_RESET)
                .isEmpty());
        assertThrows(ForbiddenException.class, () ->
                authService.resetPassword(new ResetPasswordRequest(admin.getEmail(), "000000", "HackPass123")));

        // Dedicated adminLogin requires valid 2FA OTP
        String code = otpService.issueOtp(admin, admin.getEmail(), OtpPurpose.ADMIN_2FA, 5);
        var adminSession = authService.adminLogin(new AdminLoginRequest(admin.getEmail(), "AdminSecret1", code));
        assertEquals(UserRole.ADMIN, adminSession.user().role());
        assertNotNull(adminSession.accessToken());
    }
}
