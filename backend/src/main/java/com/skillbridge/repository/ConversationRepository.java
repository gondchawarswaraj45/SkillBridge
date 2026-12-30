package com.skillbridge.repository;

import com.skillbridge.entity.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

    @Query("""
            SELECT c FROM Conversation c
            JOIN ConversationParticipant cp ON cp.conversation = c
            WHERE cp.user.id = :userId
            ORDER BY c.updatedAt DESC, c.id DESC
            """)
    List<Conversation> findAllForUser(@Param("userId") Long userId);

    List<Conversation> findByProjectIdOrderByUpdatedAtDescIdDesc(Long projectId);
}
