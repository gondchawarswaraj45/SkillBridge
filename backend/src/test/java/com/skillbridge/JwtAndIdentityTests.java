package com.skillbridge;

import com.skillbridge.entity.*;
import com.skillbridge.exception.UnauthorizedException;
import com.skillbridge.repository.OtpVerificationRepository;
import com.skillbridge.repository.RefreshTokenRepository;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.JwtService;
import com.skillbridge.security.RefreshTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@Transactional
class JwtAndIdentityTests {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private OtpVerificationRepository otpVerificationRepository;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Test
    void jwtGeneratesParsesAndRejectsTamperedToken() {
        User user = userRepository.save(User.builder()
                .firstName("Elena")
                .lastName("Rostova")
                .fullName("Elena Rostova")
                .email("elena@skillbridge.test")
                .passwordHash("hashed")
                .role(UserRole.FREELANCER)
                .build());

        String token = jwtService.generateAccessToken(user);
        assertTrue(jwtService.isTokenValid(token));
        assertEquals("elena@skillbridge.test", jwtService.extractEmail(token));
        assertEquals(user.getId(), jwtService.extractUserId(token));
        assertEquals("FREELANCER", jwtService.extractRole(token));

        assertFalse(jwtService.isTokenValid(token + "tampered"));
    }

    @Test
    void refreshTokenRotatesAndDetectsReuse() {
        User user = userRepository.save(User.builder()
                .firstName("Client")
                .lastName("One")
                .fullName("Client One")
                .email("client1@skillbridge.test")
                .passwordHash("hashed")
                .role(UserRole.CLIENT)
                .build());

        String raw1 = refreshTokenService.issueToken(user);
        var rotated = refreshTokenService.rotate(raw1);
        assertNotEquals(raw1, rotated.newRefreshToken());
        assertEquals(user.getId(), rotated.user().getId());

        // Reusing revoked token must throw and revoke all active sessions
        assertThrows(UnauthorizedException.class, () -> refreshTokenService.rotate(raw1));
        assertThrows(UnauthorizedException.class, () -> refreshTokenService.rotate(rotated.newRefreshToken()));
    }

    @Test
    void otpVerificationEntityPersistsAgainstFlywaySchema() {
        User user = userRepository.save(User.builder()
                .firstName("Admin")
                .lastName("Op")
                .fullName("Admin Op")
                .email("op@skillbridge.test")
                .passwordHash("hashed")
                .role(UserRole.ADMIN)
                .twoFactorEnabled(true)
                .build());

        otpVerificationRepository.save(OtpVerification.builder()
                .user(user)
                .email(user.getEmail())
                .otpCode("654321")
                .purpose(OtpPurpose.ADMIN_2FA)
                .expiresAt(Instant.now().plus(5, ChronoUnit.MINUTES))
                .consumed(false)
                .build());

        var found = otpVerificationRepository
                .findTopByEmailIgnoreCaseAndPurposeAndConsumedFalseOrderByCreatedAtDesc("op@skillbridge.test", OtpPurpose.ADMIN_2FA);
        assertTrue(found.isPresent());
        assertEquals("654321", found.get().getOtpCode());
    }
}
