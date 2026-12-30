package com.skillbridge.security;

import com.skillbridge.entity.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

/**
 * Central RBAC & ownership guard used by Spring Security @PreAuthorize expressions.
 * Ensures Clients only access owned projects, Freelancers only assigned projects,
 * and Admins retain read-only oversight.
 */
@Component("projectAccess")
@RequiredArgsConstructor
public class ProjectAccessEvaluator {

    private final JdbcTemplate jdbcTemplate;

    public boolean canView(Long projectId, Authentication auth) {
        CustomUserPrincipal user = extract(auth);
        if (user == null || projectId == null) return false;
        if (user.getRole() == UserRole.ADMIN) return true;
        return matchesOwnership(projectId, user.getId(), user.getRole());
    }

    public boolean isParticipant(Long projectId, Authentication auth) {
        CustomUserPrincipal user = extract(auth);
        if (user == null || projectId == null || user.getRole() == UserRole.ADMIN) return false;
        return matchesOwnership(projectId, user.getId(), user.getRole());
    }

    public boolean canManageAsClient(Long projectId, Authentication auth) {
        CustomUserPrincipal user = extract(auth);
        if (user == null || projectId == null || user.getRole() != UserRole.CLIENT) return false;
        return matchesOwnership(projectId, user.getId(), UserRole.CLIENT);
    }

    public boolean canWorkAsFreelancer(Long projectId, Authentication auth) {
        CustomUserPrincipal user = extract(auth);
        if (user == null || projectId == null || user.getRole() != UserRole.FREELANCER) return false;
        return matchesOwnership(projectId, user.getId(), UserRole.FREELANCER);
    }

    private boolean matchesOwnership(Long projectId, Long userId, UserRole role) {
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(
                "SELECT client_id, freelancer_id FROM projects WHERE id = ?", projectId);
        if (rows.isEmpty()) return false;
        Map<String, Object> row = rows.get(0);
        Object ownerObj = role == UserRole.CLIENT ? row.get("client_id") : row.get("freelancer_id");
        if (ownerObj == null) return false;
        return ((Number) ownerObj).longValue() == userId;
    }

    private CustomUserPrincipal extract(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) return null;
        return auth.getPrincipal() instanceof CustomUserPrincipal p ? p : null;
    }
}
