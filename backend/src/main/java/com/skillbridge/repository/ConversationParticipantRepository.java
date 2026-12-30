package com.skillbridge.repository;

import com.skillbridge.entity.ConversationParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConversationParticipantRepository extends JpaRepository<ConversationParticipant, Long> {
    boolean existsByConversationIdAndUserId(Long conversationId, Long userId);
    List<ConversationParticipant> findByConversationIdOrderByJoinedAtAsc(Long conversationId);
}
