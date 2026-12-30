package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.JwtService;
import com.skillbridge.websocket.StompJwtAuthInterceptor;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.MessageDeliveryException;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.security.Principal;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MessagingAndWebSocketTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private StompJwtAuthInterceptor stompInterceptor;

    private final MessageChannel noopChannel = (message, timeout) -> true;

    private User ensureUser(String email, String first, String last, UserRole role) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .firstName(first).lastName(last).fullName(first + " " + last)
                        .email(email).passwordHash(passwordEncoder.encode("Pass1234"))
                        .role(role).accountStatus(AccountStatus.ACTIVE).emailVerified(true)
                        .twoFactorEnabled(role == UserRole.ADMIN).build()));
    }

    private Message<byte[]> stompFrame(StompCommand command, String authHeader, String dest, Principal user) {
        StompHeaderAccessor accessor = StompHeaderAccessor.create(command);
        accessor.setLeaveMutable(true);
        if (authHeader != null) accessor.setNativeHeader("Authorization", authHeader);
        if (dest != null) accessor.setDestination(dest);
        if (user != null) accessor.setUser(user);
        return MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());
    }

    @Test
    void conversationsMessagesNotificationsAndStompJwtGuardWorkEndToEnd() throws Exception {
        User cl = ensureUser("t21.cl@skillbridge.test", "Client", "TwentyOne", UserRole.CLIENT);
        User fl = ensureUser("t21.fl@skillbridge.test", "Dev", "TwentyOne", UserRole.FREELANCER);
        User outsider = ensureUser("t21.out@skillbridge.test", "Out", "User", UserRole.CLIENT);
        User admin = ensureUser("t21.admin@skillbridge.test", "Admin", "TwentyOne", UserRole.ADMIN);

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String outTok = jwtService.generateAccessToken(outsider);
        String adminTok = jwtService.generateAccessToken(admin);

        // Setup project + accepted contract so client & freelancer are linked
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T21 Chat Workspace\",\"description\":\"Real-time chat\",\"budgetMin\":25000,\"budgetMax\":40000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Ready\",\"proposedBudget\":30000,\"estimatedDurationDays\":15}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Client creates conversation (auto-links freelancer)
        String convJson = mockMvc.perform(post("/api/v1/conversations")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + ",\"subject\":\"Kickoff Thread\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.participants.length()").value(2))
                .andReturn().getResponse().getContentAsString();
        long convId = objectMapper.readTree(convJson).path("data").path("id").asLong();

        // Duplicate project conversation reuses existing thread
        String convJson2 = mockMvc.perform(post("/api/v1/conversations")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"projectId\":" + projectId + "}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        assertEquals(convId, objectMapper.readTree(convJson2).path("data").path("id").asLong());

        // Outsider blocked from reading/sending messages
        mockMvc.perform(get("/api/v1/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + outTok))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/api/v1/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + outTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Intrusion\"}"))
                .andExpect(status().isForbidden());

        // Client sends message containing off-platform scam keywords -> scamFlagScore = 70
        mockMvc.perform(post("/api/v1/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Let us move to telegram and use wire transfer\",\"messageType\":\"TEXT\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.scamFlagScore").value(70.0));

        // Admin can read messages & project notifications, cannot send message
        mockMvc.perform(get("/api/v1/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1));
        mockMvc.perform(post("/api/v1/conversations/" + convId + "/messages")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"content\":\"Admin impersonation\"}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/notifications")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1));

        // Freelancer has 1 unread message and 1 unread notification
        String notifJson = mockMvc.perform(get("/api/v1/notifications")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].category").value("MESSAGE"))
                .andReturn().getResponse().getContentAsString();
        long notifId = objectMapper.readTree(notifJson).path("data").path("items").get(0).path("id").asLong();

        mockMvc.perform(get("/api/v1/notifications/unread-count")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1));

        // Client cannot mark freelancer's notification read
        mockMvc.perform(put("/api/v1/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isForbidden());

        // Freelancer marks conversation & notifications read
        mockMvc.perform(put("/api/v1/conversations/" + convId + "/read")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.markedRead").value(1));
        mockMvc.perform(put("/api/v1/notifications/" + notifId + "/read")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.isRead").value(true));
        mockMvc.perform(get("/api/v1/notifications/unread-count")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(0));

        // STOMP JWT handshake & topic authorization checks
        assertThrows(MessageDeliveryException.class,
                () -> stompInterceptor.preSend(stompFrame(StompCommand.CONNECT, null, null, null), noopChannel));
        assertThrows(MessageDeliveryException.class,
                () -> stompInterceptor.preSend(stompFrame(StompCommand.CONNECT, "Bearer invalid.jwt.here", null, null), noopChannel));

        Message<?> flConnect = stompInterceptor.preSend(
                stompFrame(StompCommand.CONNECT, "Bearer " + flTok, null, null), noopChannel);
        Principal flPrincipal = StompHeaderAccessor.wrap(flConnect).getUser();
        assertNotNull(flPrincipal);
        assertEquals(fl.getEmail(), flPrincipal.getName());

        Message<?> outConnect = stompInterceptor.preSend(
                stompFrame(StompCommand.CONNECT, "Bearer " + outTok, null, null), noopChannel);
        Principal outPrincipal = StompHeaderAccessor.wrap(outConnect).getUser();

        Message<?> adminConnect = stompInterceptor.preSend(
                stompFrame(StompCommand.CONNECT, "Bearer " + adminTok, null, null), noopChannel);
        Principal adminPrincipal = StompHeaderAccessor.wrap(adminConnect).getUser();

        // Participant & Admin allowed to subscribe; outsider rejected
        assertNotNull(stompInterceptor.preSend(
                stompFrame(StompCommand.SUBSCRIBE, null, "/topic/conversations/" + convId, flPrincipal), noopChannel));
        assertNotNull(stompInterceptor.preSend(
                stompFrame(StompCommand.SUBSCRIBE, null, "/topic/projects/" + projectId + "/notifications", adminPrincipal), noopChannel));
        assertThrows(MessageDeliveryException.class,
                () -> stompInterceptor.preSend(
                        stompFrame(StompCommand.SUBSCRIBE, null, "/topic/conversations/" + convId, outPrincipal), noopChannel));
        assertThrows(MessageDeliveryException.class,
                () -> stompInterceptor.preSend(
                        stompFrame(StompCommand.SUBSCRIBE, null, "/topic/projects/" + projectId + "/notifications", outPrincipal), noopChannel));
    }
}
