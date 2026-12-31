package com.skillbridge.integration.ai;

import com.skillbridge.integration.ai.AiModels.AiRequest;
import com.skillbridge.integration.ai.AiModels.AiResponse;
import com.skillbridge.integration.ai.AiToolsDtos.AiMeta;
import com.skillbridge.integration.ai.SemanticMatchingDtos.GenerateMeetingSummaryRequest;
import com.skillbridge.integration.ai.SemanticMatchingDtos.MeetingAiSummaryResponse;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.websocket.MeetingDtos.ActionItemDto;
import com.skillbridge.websocket.MeetingDtos.MeetingSummaryDto;
import com.skillbridge.websocket.MeetingDtos.SaveMeetingSummaryRequest;
import com.skillbridge.websocket.MeetingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MeetingAiSummaryService {

    private final AiRouterService routerService;
    private final MeetingService meetingService;
    private final ObjectMapper objectMapper;

    private record RawMeetingExtraction(
            String summaryText,
            List<String> discussionPoints,
            List<String> decisions,
            List<ActionItemDto> actionItems,
            List<String> unresolvedQuestions
    ) {}

    @Transactional
    public MeetingAiSummaryResponse generateAndSave(
            Long projectId,
            Long meetingId,
            CustomUserPrincipal principal,
            GenerateMeetingSummaryRequest req
    ) {
        AiRequest aiReq = new AiRequest(
                "MEETING_SUMMARY",
                "Extract meeting intelligence as JSON: summaryText, discussionPoints[], decisions[], actionItems[{title,assignee,dueDate,description}], unresolvedQuestions[].",
                req.transcriptText(),
                principal.getId(),
                principal.getFullName(),
                principal.getRole().name(),
                Map.of("projectId", projectId, "meetingId", meetingId)
        );

        AiResponse res = routerService.execute(aiReq, sanitized -> offlineExtract(sanitized.userPrompt()));
        RawMeetingExtraction extracted = parseOrHeuristic(res.content(), req.transcriptText());

        MeetingSummaryDto saved = meetingService.saveOrUpdateSummary(
                projectId,
                meetingId,
                principal,
                new SaveMeetingSummaryRequest(extracted.summaryText(), extracted.decisions(), extracted.actionItems())
        );

        AiMeta meta = new AiMeta(res.provider(), res.model(), res.fallbackUsed(), res.prediction(), res.advisorNotes(), res.latencyMs());
        return new MeetingAiSummaryResponse(
                saved,
                extracted.discussionPoints(),
                extracted.unresolvedQuestions(),
                extracted.actionItems(),
                meta
        );
    }

    private AiResponse offlineExtract(String transcript) {
        RawMeetingExtraction ex = heuristicExtract(transcript);
        String json;
        try {
            json = objectMapper.writeValueAsString(ex);
        } catch (Exception e) {
            json = "{}";
        }
        return new AiResponse(json, "OFFLINE_FALLBACK", "skillbridge-meeting-nlp-v1", true, true,
                List.of("OFFLINE_MEETING_SUMMARY"), 0L, Instant.now());
    }

    private RawMeetingExtraction parseOrHeuristic(String raw, String fallbackTranscript) {
        try {
            String trimmed = raw.trim();
            if (trimmed.startsWith("```")) {
                int nl = trimmed.indexOf('\n');
                if (nl > 0) trimmed = trimmed.substring(nl + 1);
                if (trimmed.endsWith("```")) trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
            RawMeetingExtraction parsed = objectMapper.readValue(trimmed.trim(), RawMeetingExtraction.class);
            if (parsed != null && parsed.summaryText() != null && !parsed.summaryText().isBlank()) {
                return parsed;
            }
        } catch (Exception ignored) {
        }
        return heuristicExtract(fallbackTranscript);
    }

    private RawMeetingExtraction heuristicExtract(String transcript) {
        String[] lines = transcript.split("\\r?\\n|(?<=[.!?])\\s+");
        List<String> points = new ArrayList<>();
        List<String> decisions = new ArrayList<>();
        List<ActionItemDto> actions = new ArrayList<>();
        List<String> questions = new ArrayList<>();

        for (String rawLine : lines) {
            String line = rawLine.trim();
            if (line.length() < 5) continue;
            String lower = line.toLowerCase(Locale.ROOT);
            if (line.endsWith("?") || lower.contains("unresolved") || lower.contains("pending question")) {
                questions.add(line);
            } else if (lower.startsWith("decision:") || lower.contains("agreed") || lower.contains("decided") || lower.contains("must be completed before")) {
                decisions.add(line.replaceFirst("(?i)^decision:\\s*", ""));
            } else if (lower.startsWith("action:") || lower.startsWith("todo:") || lower.contains("will complete")
                    || lower.contains("needs to") || lower.contains("prepare ")) {
                String clean = line.replaceFirst("(?i)^(action|todo):\\s*", "");
                String assignee = null;
                String title = clean;
                int colon = clean.indexOf(':');
                if (colon > 0 && colon < 35) {
                    assignee = clean.substring(0, colon).trim();
                    title = clean.substring(colon + 1).trim();
                }
                actions.add(new ActionItemDto(title, assignee, null, "Extracted from meeting transcript (review before task conversion)"));
            } else if (points.size() < 5) {
                points.add(line);
            }
        }

        if (points.isEmpty() && !decisions.isEmpty()) points.addAll(decisions);
        String summary = "Synthesized summary covering " + points.size() + " discussion point(s), "
                + decisions.size() + " decision(s), " + actions.size() + " reviewable action item(s), and "
                + questions.size() + " open question(s).";
        return new RawMeetingExtraction(summary, points, decisions, actions, questions);
    }
}
