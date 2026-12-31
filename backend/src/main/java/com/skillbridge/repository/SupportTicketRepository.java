package com.skillbridge.repository;

import com.skillbridge.entity.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findByUserIdOrderByCreatedAtDescIdDesc(Long userId);
    List<SupportTicket> findAllByOrderByCreatedAtDescIdDesc();
    long countByStatusIn(List<String> statuses);
}
