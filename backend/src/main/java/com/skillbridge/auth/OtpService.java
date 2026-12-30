package com.skillbridge.auth;

import com.skillbridge.entity.OtpPurpose;
import com.skillbridge.entity.OtpVerification;
import com.skillbridge.entity.User;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.repository.OtpVerificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class OtpService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final OtpVerificationRepository otpRepository;

    @Transactional
    public String issueOtp(User user, String email, OtpPurpose purpose, long ttlMinutes) {
        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        OtpVerification entity = OtpVerification.builder()
                .user(user)
                .email(email.trim().toLowerCase())
                .otpCode(code)
                .purpose(purpose)
                .expiresAt(Instant.now().plus(ttlMinutes, ChronoUnit.MINUTES))
                .consumed(false)
                .build();
        otpRepository.save(entity);
        // Never log raw OTP in production; dev/staging mail dispatch hooks here in T28
        log.debug("Issued {} OTP for {} (expires in {}m)", purpose, email, ttlMinutes);
        return code;
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public OtpVerification verifyAndConsume(String email, String code, OtpPurpose purpose) {
        OtpVerification latest = otpRepository
                .findTopByEmailIgnoreCaseAndPurposeAndConsumedFalseOrderByCreatedAtDesc(email.trim(), purpose)
                .orElseThrow(() -> new BadRequestException("Invalid or expired verification code"));

        if (latest.getExpiresAt().isBefore(Instant.now())) {
            latest.setConsumed(true);
            otpRepository.save(latest);
            throw new BadRequestException("Verification code expired");
        }
        if (!latest.getOtpCode().equals(code.trim())) {
            throw new BadRequestException("Invalid verification code");
        }

        latest.setConsumed(true);
        return otpRepository.save(latest);
    }
}
