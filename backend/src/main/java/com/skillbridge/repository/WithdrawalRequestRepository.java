package com.skillbridge.repository;

import com.skillbridge.entity.WithdrawalRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WithdrawalRequestRepository extends JpaRepository<WithdrawalRequest, Long> {
    List<WithdrawalRequest> findByFreelancerIdOrderByRequestedAtDescIdDesc(Long freelancerId);
    List<WithdrawalRequest> findAllByOrderByRequestedAtDescIdDesc();
    Optional<WithdrawalRequest> findByReferenceCode(String referenceCode);
}
