package com.skillbridge.websocket;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.repository.*;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MessagingDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class MessagingService {

    private static final List<String> SCAM_KEYWORDS = List.of(
            "telegram", "whatsapp", "wire transfer", "gift card", "pay outside", "western union", "crypto wallet"
    );

    private final ConversationRepository conversationRepo;
    private final ConversationParticipantRepository participantRepo;
    private final MessageRepository messageRepo;
    private final ProjectRepository projectRepo;
    private final ContractRepository contractRepo;
    private final UserRepository userRepo;
    private final RealtimePublisher realtimePublisher;
    private final NotificationService notificationService;

    @Transactional
    public ConversationDto createConversation(CustomUserPrincipal principal, CreateConversationRequest req) {
        User caller = userRepo.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + principal.getId()));

        Project project = null;
        if (req.projectId() != null) {
            project = projectRepo.findById(req.projectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + req.projectId()));
        }
        Contract contract = null;
        if (req.contractId() != null) {
            contract = contractRepo.findById(req.contractId())
                    .orElseThrow(() -> new ResourceNotFoundException("Contract not found: " + req.contractId()));
            if (project == null) {
                project = contract.getProject();
            }
        }

        Long targetUserId = req.participantUserId();
        if (targetUserId == null && project != null) {
            if (project.getClient() != null && project.getClient().getId().equals(caller.getId())) {
                targetUserId = project.getFreelancer() != null ? project.getFreelancer().getId() : null;
            } else if (project.getFreelancer() != null && project.getFreelancer().getId().equals(caller.getId())) {
                targetUserId = project.getClient() != null ? project.getClient().getId() : null;
            } else if (principal.getRole() != UserRole.ADMIN) {
                throw new ForbiddenException("Only project participants can start a project conversation");
            }
        }
        if (targetUserId == null) {
            throw new BadRequestException("participantUserId is required");
        }
        if (targetUserId.equals(caller.getId())) {
            throw new BadRequestException("Cannot start a conversation with yourself");
        }

        final Long resolvedTargetUserId = targetUserId;
        User target = userRepo.findById(resolvedTargetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Participant not found: " + resolvedTargetUserId));

        // Reuse existing conversation between the same pair for the same project if present
        if (project != null) {
            for (Conversation existing : conversationRepo.findByProjectIdOrderByUpdatedAtDescIdDesc(project.getId())) {
                if (participantRepo.existsByConversationIdAndUserId(existing.getId(), caller.getId())
                        && participantRepo.existsByConversationIdAndUserId(existing.getId(), target.getId())) {
                    return toConversationDto(existing, caller.getId());
                }
            }
        }

        String subject = (req.subject() != null && !req.subject().isBlank())
                ? req.subject().trim()
                : (project != null ? project.getTitle() : "Direct Message");

        Conversation saved = conversationRepo.save(Conversation.builder()
                .project(project)
                .contract(contract)
                .subject(subject)
                .build());

        participantRepo.save(ConversationParticipant.builder().conversation(saved).user(caller).build());
        participantRepo.save(ConversationParticipant.builder().conversation(saved).user(target).build());

        return toConversationDto(saved, caller.getId());
    }

    @Transactional(readOnly = true)
    public List<ConversationDto> listMyConversations(Long userId) {
        return conversationRepo.findAllForUser(userId).stream()
                .map(c -> toConversationDto(c, userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public PageResponse<MessageDto> getMessages(
            Long conversationId,
            CustomUserPrincipal principal,
            int page,
            int size
    ) {
        ensureConversationExists(conversationId);
        boolean isAdmin = principal.getRole() == UserRole.ADMIN;
        if (!isAdmin && !participantRepo.existsByConversationIdAndUserId(conversationId, principal.getId())) {
            throw new ForbiddenException("Access denied for conversation " + conversationId);
        }
        PageRequest pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100));
        Page<Message> rows = messageRepo.findByConversationIdOrderByCreatedAtDescIdDesc(conversationId, pageable);
        return PageResponse.from(rows, MessageDto::from);
    }

    @Transactional
    public MessageDto sendMessage(Long conversationId, CustomUserPrincipal principal, SendMessageRequest req) {
        Conversation conversation = ensureConversationExists(conversationId);
        if (!participantRepo.existsByConversationIdAndUserId(conversationId, principal.getId())) {
            throw new ForbiddenException("Only conversation participants can send messages");
        }

        User sender = userRepo.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Sender not found: " + principal.getId()));

        String content = req.content().trim();
        MessageType type = req.messageType() != null ? req.messageType() : MessageType.TEXT;
        BigDecimal scamScore = computeScamScore(content);

        Message saved = messageRepo.save(Message.builder()
                .conversation(conversation)
                .sender(sender)
                .content(content)
                .messageType(type)
                .attachmentUrl(req.attachmentUrl())
                .isRead(false)
                .scamFlagScore(scamScore)
                .build());

        conversation.setUpdatedAt(Instant.now());
        conversationRepo.save(conversation);

        MessageDto dto = MessageDto.from(saved);
        realtimePublisher.publishMessage(dto);

        if (conversation.getProject() != null) {
            Long projectId = conversation.getProject().getId();
            for (ConversationParticipant cp : participantRepo.findByConversationIdOrderByJoinedAtAsc(conversationId)) {
                User u = cp.getUser();
                if (!u.getId().equals(sender.getId())) {
                    notificationService.pushProjectNotification(
                            projectId,
                            u.getId(),
                            u.getRole().name(),
                            "MESSAGE",
                            "New message from " + sender.getFullName(),
                            content.length() > 140 ? content.substring(0, 140) + "..." : content
                    );
                }
            }
        }
        return dto;
    }

    @Transactional
    public int markConversationRead(Long conversationId, CustomUserPrincipal principal) {
        ensureConversationExists(conversationId);
        if (!participantRepo.existsByConversationIdAndUserId(conversationId, principal.getId())) {
            throw new ForbiddenException("Access denied for conversation " + conversationId);
        }
        return messageRepo.markIncomingAsRead(conversationId, principal.getId());
    }

    private Conversation ensureConversationExists(Long conversationId) {
        return conversationRepo.findById(conversationId)
                .orElseThrow(() -> new ResourceNotFoundException("Conversation not found: " + conversationId));
    }

    private ConversationDto toConversationDto(Conversation c, Long viewerUserId) {
        List<ParticipantDto> participants = participantRepo.findByConversationIdOrderByJoinedAtAsc(c.getId())
                .stream().map(ParticipantDto::from).toList();
        MessageDto last = messageRepo.findFirstByConversationIdOrderByCreatedAtDescIdDesc(c.getId())
                .map(MessageDto::from).orElse(null);
        long unread = messageRepo.countByConversationIdAndIsReadFalseAndSenderIdNot(c.getId(), viewerUserId);
        return new ConversationDto(
                c.getId(),
                c.getProject() != null ? c.getProject().getId() : null,
                c.getContract() != null ? c.getContract().getId() : null,
                c.getSubject(),
                participants,
                last,
                unread,
                c.getUpdatedAt()
        );
    }

    private BigDecimal computeScamScore(String content) {
        String lower = content.toLowerCase(Locale.ROOT);
        int hits = 0;
        for (String kw : SCAM_KEYWORDS) {
            if (lower.contains(kw)) hits++;
        }
        int score = Math.min(100, hits * 35);
        return BigDecimal.valueOf(score).setScale(2);
    }
}
