package com.skillbridge.governance;

import com.skillbridge.entity.AuditLog;
import com.skillbridge.entity.User;
import com.skillbridge.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Transactional
    public AuditLog record(User actor, String action, String targetEntity, String details) {
        return auditLogRepository.save(AuditLog.builder()
                .actorId(actor != null ? actor.getId() : null)
                .actorName(actor != null ? actor.getFullName() : "System")
                .actorRole(actor != null ? actor.getRole().name() : "SYSTEM")
                .action(action)
                .targetEntity(targetEntity)
                .details(details)
                .build());
    }

    @Transactional
    public AuditLog record(Long actorId, String actorName, String actorRole, String action, String targetEntity, String details, String ipAddress) {
        return auditLogRepository.save(AuditLog.builder()
                .actorId(actorId)
                .actorName(actorName)
                .actorRole(actorRole)
                .action(action)
                .targetEntity(targetEntity)
                .details(details)
                .ipAddress(ipAddress)
                .build());
    }
}
