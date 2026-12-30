package com.skillbridge;

import com.skillbridge.entity.AccountStatus;
import com.skillbridge.entity.User;
import com.skillbridge.entity.UserRole;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.JwtService;
import com.skillbridge.websocket.MeetingDtos.WebRtcSignalMessage;
import com.skillbridge.websocket.MeetingSignalingController;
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
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.security.Principal;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MeetingAndSignalingTests {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private JwtService jwtService;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private StompJwtAuthInterceptor stompInterceptor;
    @Autowired private MeetingSignalingController signalingController;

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
    void meetingsSummariesActionItemConversionAndWebRtcSignalingSecurityWorkEndToEnd() throws Exception {
        User cl = ensureUser("t22.cl@skillbridge.test", "Client", "TwentyTwo", UserRole.CLIENT);
        User fl = ensureUser("t22.fl@skillbridge.test", "Dev", "TwentyTwo", UserRole.FREELANCER);
        User outsider = ensureUser("t22.out@skillbridge.test", "Out", "TwentyTwo", UserRole.CLIENT);
        User admin = ensureUser("t22.admin@skillbridge.test", "Admin", "TwentyTwo", UserRole.ADMIN);

        String clTok = jwtService.generateAccessToken(cl);
        String flTok = jwtService.generateAccessToken(fl);
        String outTok = jwtService.generateAccessToken(outsider);
        String adminTok = jwtService.generateAccessToken(admin);

        // Create project + contract
        String pj = mockMvc.perform(post("/api/v1/projects")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"T22 Video Meetings\",\"description\":\"WebRTC rooms\",\"budgetMin\":40000,\"budgetMax\":60000}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long projectId = objectMapper.readTree(pj).path("data").path("id").asLong();

        String prj = mockMvc.perform(post("/api/v1/projects/" + projectId + "/proposals")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"coverLetter\":\"Go\",\"proposedBudget\":50000,\"estimatedDurationDays\":20}"))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        mockMvc.perform(put("/api/v1/proposals/" + objectMapper.readTree(prj).path("data").path("id").asLong() + "/accept")
                        .header("Authorization", "Bearer " + clTok))
                .andExpect(status().isCreated());

        // Admin cannot schedule meeting; client schedules meeting
        String scheduledAt = Instant.now().plusSeconds(3600).toString();
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/meetings")
                        .header("Authorization", "Bearer " + adminTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Blocked Admin\",\"scheduledAt\":\"" + scheduledAt + "\"}"))
                .andExpect(status().isForbidden());

        String mJson = mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/meetings")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Sprint Kickoff\",\"scheduledAt\":\"" + scheduledAt + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.status").value("UPCOMING"))
                .andReturn().getResponse().getContentAsString();
        JsonNode mData = objectMapper.readTree(mJson).path("data");
        long meetingId = mData.path("id").asLong();
        String roomCode = mData.path("roomCode").asString();
        assertTrue(roomCode.startsWith("sb-" + projectId + "-"));

        // Freelancer notified & moves meeting to LIVE
        mockMvc.perform(get("/api/v1/notifications/unread-count")
                        .header("Authorization", "Bearer " + flTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.unreadCount").value(1));

        mockMvc.perform(put("/api/v1/projects/" + projectId + "/monitoring/meetings/" + meetingId + "/status")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"LIVE\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("LIVE"));

        // Save summary with decisions + action items
        mockMvc.perform(put("/api/v1/projects/" + projectId + "/monitoring/meetings/" + meetingId + "/summary")
                        .header("Authorization", "Bearer " + clTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"summaryText\":\"Agreed on payment gateway order.\",\"decisions\":[\"Complete payment before order mgmt\"],\"actionItems\":[{\"title\":\"Finish Razorpay integration\",\"assignee\":\"Dev TwentyTwo\",\"description\":\"HMAC webhooks included\"}]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.decisions[0]").value("Complete payment before order mgmt"))
                .andExpect(jsonPath("$.data.actionItems[0].title").value("Finish Razorpay integration"));

        // Convert action item into real project task
        mockMvc.perform(post("/api/v1/projects/" + projectId + "/monitoring/meetings/" + meetingId + "/summary/convert-task")
                        .header("Authorization", "Bearer " + flTok)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"actionItemIndex\":0}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("Finish Razorpay integration"))
                .andExpect(jsonPath("$.data.status").value("TODO"));

        // Task actually exists in project_tasks
        mockMvc.perform(get("/api/v1/projects/" + projectId + "/monitoring/tasks")
                        .header("Authorization", "Bearer " + adminTok))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1));

        // WebRTC STOMP room guards: participant allowed, admin read-only, outsider blocked
        Principal flPrincipal = StompHeaderAccessor.wrap(stompInterceptor.preSend(
                stompFrame(StompCommand.CONNECT, "Bearer " + flTok, null, null), noopChannel)).getUser();
        Principal outPrincipal = StompHeaderAccessor.wrap(stompInterceptor.preSend(
                stompFrame(StompCommand.CONNECT, "Bearer " + outTok, null, null), noopChannel)).getUser();
        Principal adminPrincipal = StompHeaderAccessor.wrap(stompInterceptor.preSend(
                stompFrame(StompCommand.CONNECT, "Bearer " + adminTok, null, null), noopChannel)).getUser();

        assertNotNull(stompInterceptor.preSend(
                stompFrame(StompCommand.SUBSCRIBE, null, "/topic/meetings/" + roomCode, flPrincipal), noopChannel));
        assertNotNull(stompInterceptor.preSend(
                stompFrame(StompCommand.SEND, null, "/app/meetings/" + roomCode + "/signal", flPrincipal), noopChannel));
        assertThrows(MessageDeliveryException.class,
                () -> stompInterceptor.preSend(
                        stompFrame(StompCommand.SEND, null, "/app/meetings/" + roomCode + "/signal", adminPrincipal), noopChannel));
        assertThrows(MessageDeliveryException.class,
                () -> stompInterceptor.preSend(
                        stompFrame(StompCommand.SUBSCRIBE, null, "/topic/meetings/" + roomCode, outPrincipal), noopChannel));
        assertThrows(MessageDeliveryException.class,
                () -> stompInterceptor.preSend(
                        stompFrame(StompCommand.SEND, null, "/app/meetings/" + roomCode + "/signal", outPrincipal), noopChannel));

        // Signal controller relays OFFER cleanly without throwing
        assertDoesNotThrow(() -> signalingController.relaySignal(
                roomCode,
                new WebRtcSignalMessage("OFFER", "v=0...", null, null, null, cl.getId(), 99999L, "Spoofed", null),
                flPrincipal
        ));
    }
}
