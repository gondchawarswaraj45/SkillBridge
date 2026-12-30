package com.skillbridge.repository;

import com.skillbridge.entity.ProjectNotification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProjectNotificationRepository extends JpaRepository<ProjectNotification, Long> {
    Page<ProjectNotification> findByRecipientUserIdOrderByCreatedAtDescIdDesc(Long userId, Pageable pageable);
    Page<ProjectNotification> findByProjectIdOrderByCreatedAtDescIdDesc(Long projectId, Pageable pageable);
    long countByRecipientUserIdAndIsReadFalse(Long userId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE ProjectNotification n SET n.isRead = true WHERE n.recipientUser.id = :userId AND n.isRead = false")
    int markAllReadForUser(@Param("userId") Long userId);
}
