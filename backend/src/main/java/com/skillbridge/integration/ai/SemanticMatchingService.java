package com.skillbridge.integration.ai;

import com.skillbridge.entity.*;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.integration.ai.SemanticMatchingDtos.*;
import com.skillbridge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SemanticMatchingService {

    private static final String NS_FREELANCERS = "freelancers";
    private static final String NS_PROJECTS = "projects";

    private final InMemoryVectorStore vectorStore;
    private final FreelancerProfileRepository freelancerProfileRepo;
    private final FreelancerSkillRepository freelancerSkillRepo;
    private final ProjectRepository projectRepo;
    private final ProjectSkillRepository projectSkillRepo;

    @Transactional(readOnly = true)
    public ReindexResponse reindexAll() {
        long flCount = reindexFreelancers();
        long prCount = reindexOpenProjects();
        return new ReindexResponse(flCount, prCount, vectorStore.getEmbeddingProvider());
    }

    @Transactional(readOnly = true)
    public long reindexFreelancers() {
        vectorStore.deleteByNamespace(NS_FREELANCERS);
        List<FreelancerProfile> profiles = freelancerProfileRepo.findAll();
        for (FreelancerProfile p : profiles) {
            User u = p.getUser();
            List<String> skillNames = freelancerSkillRepo.findByFreelancerId(u.getId()).stream()
                    .map(fs -> fs.getSkill().getName())
                    .toList();
            String doc = (p.getProfessionalTitle() + " "
                    + safe(p.getHeadline()) + " "
                    + safe(p.getBio()) + " "
                    + String.join(" ", skillNames) + " "
                    + safe(p.getLocation())).trim();

            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("userId", u.getId());
            meta.put("fullName", u.getFullName());
            meta.put("title", p.getProfessionalTitle());
            meta.put("availability", p.getAvailability().name());
            meta.put("hourlyRate", p.getHourlyRate());
            meta.put("ratingAverage", p.getRatingAverage());
            meta.put("skills", skillNames);
            vectorStore.upsert(NS_FREELANCERS, String.valueOf(u.getId()), doc, meta);
        }
        return profiles.size();
    }

    @Transactional(readOnly = true)
    public long reindexOpenProjects() {
        vectorStore.deleteByNamespace(NS_PROJECTS);
        List<Project> openProjects = projectRepo.findAll().stream()
                .filter(p -> p.getStatus() == ProjectStatus.OPEN)
                .toList();
        for (Project p : openProjects) {
            List<String> skillNames = projectSkillRepo.findByProjectId(p.getId()).stream()
                    .map(ps -> ps.getSkill().getName())
                    .toList();
            String doc = (p.getTitle() + " " + p.getDescription() + " " + String.join(" ", skillNames)).trim();
            Map<String, Object> meta = new LinkedHashMap<>();
            meta.put("projectId", p.getId());
            meta.put("title", p.getTitle());
            meta.put("budgetMin", p.getBudgetMin());
            meta.put("budgetMax", p.getBudgetMax());
            meta.put("contractModel", p.getContractModel().name());
            meta.put("skills", skillNames);
            vectorStore.upsert(NS_PROJECTS, String.valueOf(p.getId()), doc, meta);
        }
        return openProjects.size();
    }

    @Transactional(readOnly = true)
    public List<TalentMatchDto> matchFreelancersForProject(Long projectId, int topK) {
        Project p = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        List<String> reqSkills = projectSkillRepo.findByProjectId(projectId).stream()
                .map(ps -> ps.getSkill().getName())
                .toList();
        String query = p.getTitle() + " " + p.getDescription() + " " + String.join(" ", reqSkills);
        return searchTalentInternal(query, reqSkills, topK);
    }

    @Transactional(readOnly = true)
    public List<TalentMatchDto> searchTalent(SemanticSearchRequest req) {
        List<String> reqSkills = req.requiredSkills() != null ? req.requiredSkills() : List.of();
        int topK = req.topK() != null ? req.topK() : 10;
        String combined = req.query() + " " + String.join(" ", reqSkills);
        return searchTalentInternal(combined, reqSkills, topK);
    }

    @Transactional(readOnly = true)
    public List<ProjectMatchDto> matchProjectsForFreelancer(Long freelancerUserId, int topK) {
        FreelancerProfile fp = freelancerProfileRepo.findByUserId(freelancerUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Freelancer profile not found for user: " + freelancerUserId));
        List<String> flSkills = freelancerSkillRepo.findByFreelancerId(freelancerUserId).stream()
                .map(fs -> fs.getSkill().getName())
                .toList();
        reindexOpenProjects();

        String query = fp.getProfessionalTitle() + " " + safe(fp.getHeadline()) + " "
                + safe(fp.getBio()) + " " + String.join(" ", flSkills);
        Set<String> flSkillLower = toLowerSet(flSkills);

        return vectorStore.similaritySearch(NS_PROJECTS, query, topK).stream()
                .map(doc -> {
                    @SuppressWarnings("unchecked")
                    List<String> projSkills = (List<String>) doc.metadata().getOrDefault("skills", List.of());
                    List<String> matched = projSkills.stream()
                            .filter(s -> flSkillLower.contains(s.toLowerCase(Locale.ROOT))).toList();
                    double overlap = projSkills.isEmpty() ? doc.score() : ((double) matched.size() / projSkills.size());
                    int score = (int) Math.round(Math.min(1.0, doc.score() * 0.70 + overlap * 0.30) * 100);
                    String reason = matched.isEmpty()
                            ? "Semantic description similarity: " + Math.round(doc.score() * 100) + "%"
                            : "Matched skills (" + String.join(", ", matched) + ") + semantic fit " + Math.round(doc.score() * 100) + "%";
                    return new ProjectMatchDto(
                            ((Number) doc.metadata().get("projectId")).longValue(),
                            String.valueOf(doc.metadata().get("title")),
                            (BigDecimal) doc.metadata().get("budgetMin"),
                            (BigDecimal) doc.metadata().get("budgetMax"),
                            String.valueOf(doc.metadata().get("contractModel")),
                            score,
                            round3(doc.score()),
                            matched,
                            reason,
                            vectorStore.getEmbeddingProvider()
                    );
                })
                .sorted(Comparator.comparingInt(ProjectMatchDto::matchScore).reversed())
                .toList();
    }

    private List<TalentMatchDto> searchTalentInternal(String query, List<String> reqSkills, int topK) {
        reindexFreelancers();
        return vectorStore.similaritySearch(NS_FREELANCERS, query, topK).stream()
                .map(doc -> {
                    @SuppressWarnings("unchecked")
                    List<String> flSkills = (List<String>) doc.metadata().getOrDefault("skills", List.of());
                    Set<String> flLower = toLowerSet(flSkills);
                    List<String> matched = reqSkills.stream()
                            .filter(s -> flLower.contains(s.toLowerCase(Locale.ROOT))).toList();
                    List<String> missing = reqSkills.stream()
                            .filter(s -> !flLower.contains(s.toLowerCase(Locale.ROOT))).toList();
                    double overlap = reqSkills.isEmpty() ? doc.score() : ((double) matched.size() / reqSkills.size());
                    int score = (int) Math.round(Math.min(1.0, doc.score() * 0.70 + overlap * 0.30) * 100);
                    String reason = matched.isEmpty()
                            ? "Semantic profile alignment: " + Math.round(doc.score() * 100) + "%"
                            : "Covers " + matched.size() + "/" + reqSkills.size() + " required skills (" + String.join(", ", matched) + ")";

                    return new TalentMatchDto(
                            ((Number) doc.metadata().get("userId")).longValue(),
                            String.valueOf(doc.metadata().get("fullName")),
                            String.valueOf(doc.metadata().get("title")),
                            String.valueOf(doc.metadata().get("availability")),
                            (BigDecimal) doc.metadata().get("hourlyRate"),
                            (BigDecimal) doc.metadata().get("ratingAverage"),
                            score,
                            round3(doc.score()),
                            matched,
                            missing,
                            reason,
                            vectorStore.getEmbeddingProvider()
                    );
                })
                .sorted(Comparator.comparingInt(TalentMatchDto::matchScore).reversed())
                .toList();
    }

    private Set<String> toLowerSet(List<String> list) {
        Set<String> set = new HashSet<>();
        for (String s : list) set.add(s.toLowerCase(Locale.ROOT));
        return set;
    }

    private String safe(String s) {
        return s != null ? s : "";
    }

    private double round3(double v) {
        return Math.round(v * 1000.0) / 1000.0;
    }
}
