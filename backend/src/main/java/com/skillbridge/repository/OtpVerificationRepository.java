package com.skillbridge.repository;

import com.skillbridge.entity.OtpPurpose;
import com.skillbridge.entity.OtpVerification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {
    Optional<OtpVerification> findTopByEmailIgnoreCaseAndPurposeAndConsumedFalseOrderByCreatedAtDesc(
            String email, OtpPurpose purpose);
}
