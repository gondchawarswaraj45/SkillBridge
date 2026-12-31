package com.skillbridge.repository;

import com.skillbridge.entity.Dispute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DisputeRepository extends JpaRepository<Dispute, Long> {
    List<Dispute> findByOpenedByUserIdOrderByCreatedAtDescIdDesc(Long userId);
    List<Dispute> findAllByOrderByCreatedAtDescIdDesc();
    long countByStatusIn(List<String> statuses);
}
