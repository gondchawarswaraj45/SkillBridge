package com.skillbridge.repository;

import com.skillbridge.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface MessageRepository extends JpaRepository<Message, Long> {
    Page<Message> findByConversationIdOrderByCreatedAtDescIdDesc(Long conversationId, Pageable pageable);
    Optional<Message> findFirstByConversationIdOrderByCreatedAtDescIdDesc(Long conversationId);
    long countByConversationIdAndIsReadFalseAndSenderIdNot(Long conversationId, Long senderId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Message m SET m.isRead = true WHERE m.conversation.id = :convId AND m.sender.id <> :readerId AND m.isRead = false")
    int markIncomingAsRead(@Param("convId") Long conversationId, @Param("readerId") Long readerId);
}
