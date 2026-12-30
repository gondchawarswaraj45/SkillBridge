package com.skillbridge.user;

import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.*;
import com.skillbridge.exception.ForbiddenException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.repository.*;
import com.skillbridge.user.UserProfileDtos.*;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserRepository userRepository;
    private final FreelancerProfileRepository freelancerProfileRepo;
    private final ClientProfileRepository clientProfileRepo;
    private final CategoryRepository categoryRepo;
    private final SkillRepository skillRepo;
    private final FreelancerSkillRepository freelancerSkillRepo;
    private final PortfolioItemRepository portfolioRepo;

    @Transactional(readOnly = true)
    public PageResponse<FreelancerSummaryDto> searchFreelancers(
            String q, String location, BigDecimal maxRate, AvailabilityStatus availability, int page, int size
    ) {
        Specification<FreelancerProfile> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("professionalTitle")), pattern),
                        cb.like(cb.lower(root.get("headline")), pattern),
                        cb.like(cb.lower(root.get("bio")), pattern),
                        cb.like(cb.lower(root.join("user").get("fullName")), pattern)
                ));
            }
            if (location != null && !location.isBlank()) {
                predicates.add(cb.like(cb.lower(root.get("location")), "%" + location.trim().toLowerCase() + "%"));
            }
            if (maxRate != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("hourlyRate"), maxRate));
            }
            if (availability != null) {
                predicates.add(cb.equal(root.get("availability"), availability));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        var pageable = PageRequest.of(Math.max(0, page), Math.min(50, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "ratingAverage"));
        var pageData = freelancerProfileRepo.findAll(spec, pageable);

        return PageResponse.from(pageData, fp -> {
            List<String> skillNames = freelancerSkillRepo.findByFreelancerId(fp.getUser().getId()).stream()
                    .map(fs -> fs.getSkill().getName())
                    .toList();
            return new FreelancerSummaryDto(
                    fp.getUser().getId(),
                    fp.getUser().getFullName(),
                    fp.getProfessionalTitle(),
                    fp.getHeadline(),
                    fp.getHourlyRate(),
                    fp.getExperienceYears(),
                    fp.getAvailability(),
                    fp.getLocation(),
                    fp.getRatingAverage(),
                    fp.getCompletedProjectsCount(),
                    fp.getUser().isIdentityVerified(),
                    skillNames
            );
        });
    }

    @Transactional(readOnly = true)
    public FreelancerDetailDto getFreelancerDetail(Long userId) {
        FreelancerProfile fp = freelancerProfileRepo.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Freelancer profile not found"));
        List<SkillDto> skills = freelancerSkillRepo.findByFreelancerId(userId).stream()
                .map(fs -> SkillDto.from(fs.getSkill()))
                .toList();
        List<PortfolioItemDto> portfolio = portfolioRepo.findByFreelancerIdOrderByCreatedAtDesc(userId).stream()
                .map(PortfolioItemDto::from)
                .toList();
        User u = fp.getUser();
        return new FreelancerDetailDto(
                u.getId(), u.getFullName(), u.getEmail(), fp.getProfessionalTitle(), fp.getHeadline(),
                fp.getBio(), fp.getHourlyRate(), fp.getExperienceYears(), fp.getAvailability(),
                fp.getLocation(), fp.getResumeUrl(), fp.getGithubUrl(), fp.getLinkedinUrl(),
                fp.getPortfolioUrl(), fp.getRatingAverage(), fp.getCompletedProjectsCount(),
                u.isIdentityVerified(), skills, portfolio
        );
    }

    @Transactional
    public FreelancerDetailDto upsertFreelancerProfile(Long userId, UpdateFreelancerProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        FreelancerProfile fp = freelancerProfileRepo.findByUserId(userId)
                .orElseGet(() -> FreelancerProfile.builder().user(user).professionalTitle(req.professionalTitle()).build());

        fp.setProfessionalTitle(req.professionalTitle().trim());
        fp.setHeadline(req.headline());
        fp.setBio(req.bio());
        fp.setHourlyRate(req.hourlyRate() != null ? req.hourlyRate() : BigDecimal.ZERO);
        fp.setExperienceYears(req.experienceYears() != null ? req.experienceYears() : 0);
        if (req.availability() != null) fp.setAvailability(req.availability());
        fp.setLocation(req.location());
        fp.setResumeUrl(req.resumeUrl());
        fp.setGithubUrl(req.githubUrl());
        fp.setLinkedinUrl(req.linkedinUrl());
        fp.setPortfolioUrl(req.portfolioUrl());
        freelancerProfileRepo.save(fp);

        if (req.skillIds() != null) {
            var existing = freelancerSkillRepo.findByFreelancerId(userId);
            freelancerSkillRepo.deleteAll(existing);
            for (Long skillId : req.skillIds()) {
                skillRepo.findById(skillId).ifPresent(skill ->
                        freelancerSkillRepo.save(FreelancerSkill.builder()
                                .freelancer(user)
                                .skill(skill)
                                .experienceLevel(SkillLevel.INTERMEDIATE)
                                .yearsUsed(1)
                                .build()));
            }
        }

        if (!user.isOnboardingCompleted()) {
            user.setOnboardingCompleted(true);
            userRepository.save(user);
        }
        return getFreelancerDetail(userId);
    }

    @Transactional(readOnly = true)
    public ClientProfileDto getClientProfile(Long userId) {
        ClientProfile cp = clientProfileRepo.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Client profile not found"));
        return ClientProfileDto.from(cp);
    }

    @Transactional
    public ClientProfileDto upsertClientProfile(Long userId, UpdateClientProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        ClientProfile cp = clientProfileRepo.findByUserId(userId)
                .orElseGet(() -> ClientProfile.builder().user(user).companyName(req.companyName()).build());

        cp.setCompanyName(req.companyName().trim());
        cp.setCompanyDescription(req.companyDescription());
        cp.setIndustry(req.industry());
        cp.setWebsite(req.website());
        cp.setCompanySize(req.companySize());
        cp.setLocation(req.location());
        cp.setLogoUrl(req.logoUrl());
        clientProfileRepo.save(cp);

        if (!user.isOnboardingCompleted()) {
            user.setOnboardingCompleted(true);
            userRepository.save(user);
        }
        return ClientProfileDto.from(cp);
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> listCategories() {
        return categoryRepo.findByActiveTrueOrderByNameAsc().stream().map(CategoryDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<SkillDto> listSkills(Long categoryId) {
        List<Skill> skills = categoryId != null
                ? skillRepo.findByCategoryIdAndActiveTrueOrderByNameAsc(categoryId)
                : skillRepo.findByActiveTrueOrderByNameAsc();
        return skills.stream().map(SkillDto::from).toList();
    }

    @Transactional(readOnly = true)
    public List<PortfolioItemDto> myPortfolio(Long userId) {
        return portfolioRepo.findByFreelancerIdOrderByCreatedAtDesc(userId).stream()
                .map(PortfolioItemDto::from)
                .toList();
    }

    @Transactional
    public PortfolioItemDto addPortfolioItem(Long userId, PortfolioItemRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        PortfolioItem item = portfolioRepo.save(PortfolioItem.builder()
                .freelancer(user)
                .title(req.title().trim())
                .description(req.description())
                .category(req.category())
                .projectUrl(req.projectUrl())
                .githubUrl(req.githubUrl())
                .imageUrl(req.imageUrl())
                .techStackJson(req.techStackJson())
                .build());
        return PortfolioItemDto.from(item);
    }

    @Transactional
    public void deletePortfolioItem(Long userId, Long itemId) {
        PortfolioItem item = portfolioRepo.findById(itemId)
                .orElseThrow(() -> new ResourceNotFoundException("Portfolio item not found"));
        if (!item.getFreelancer().getId().equals(userId)) {
            throw new ForbiddenException("You can only delete your own portfolio items");
        }
        portfolioRepo.delete(item);
    }
}
