package com.skillbridge.user;

import com.skillbridge.auth.AuthDtos.AuthUserResponse;
import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.AvailabilityStatus;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.repository.UserRepository;
import com.skillbridge.security.CustomUserPrincipal;
import com.skillbridge.user.UserProfileDtos.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Users, Profiles & Taxonomy", description = "Current user, freelancers, clients, categories, skills & portfolios")
public class UserProfileController {

    private final UserProfileService profileService;
    private final UserRepository userRepository;

    @GetMapping("/users/me")
    @Operation(summary = "Get current authenticated user")
    public ResponseEntity<ApiResponse<AuthUserResponse>> getCurrentUser(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        var user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(ApiResponse.success(AuthUserResponse.from(user)));
    }

    @GetMapping("/freelancers")
    @Operation(summary = "Search and filter freelancers")
    public ResponseEntity<ApiResponse<PageResponse<FreelancerSummaryDto>>> searchFreelancers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) BigDecimal maxRate,
            @RequestParam(required = false) AvailabilityStatus availability,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                profileService.searchFreelancers(q, location, maxRate, availability, page, size)));
    }

    @GetMapping("/freelancers/{userId}")
    @Operation(summary = "Get public freelancer profile with skills and portfolio")
    public ResponseEntity<ApiResponse<FreelancerDetailDto>> getFreelancer(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(profileService.getFreelancerDetail(userId)));
    }

    @PutMapping("/freelancers/me")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Create or update authenticated freelancer profile")
    public ResponseEntity<ApiResponse<FreelancerDetailDto>> updateMyFreelancerProfile(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody UpdateFreelancerProfileRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                profileService.upsertFreelancerProfile(principal.getId(), req),
                "Freelancer profile updated"));
    }

    @GetMapping("/clients/{userId}")
    @Operation(summary = "Get client company profile")
    public ResponseEntity<ApiResponse<ClientProfileDto>> getClient(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(profileService.getClientProfile(userId)));
    }

    @PutMapping("/clients/me")
    @PreAuthorize("hasRole('CLIENT')")
    @Operation(summary = "Create or update authenticated client company profile")
    public ResponseEntity<ApiResponse<ClientProfileDto>> updateMyClientProfile(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody UpdateClientProfileRequest req
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                profileService.upsertClientProfile(principal.getId(), req),
                "Client profile updated"));
    }

    @GetMapping("/categories")
    @Operation(summary = "List active marketplace categories")
    public ResponseEntity<ApiResponse<List<CategoryDto>>> listCategories() {
        return ResponseEntity.ok(ApiResponse.success(profileService.listCategories()));
    }

    @GetMapping("/skills")
    @Operation(summary = "List active skills (optionally filtered by categoryId)")
    public ResponseEntity<ApiResponse<List<SkillDto>>> listSkills(
            @RequestParam(required = false) Long categoryId
    ) {
        return ResponseEntity.ok(ApiResponse.success(profileService.listSkills(categoryId)));
    }

    @GetMapping("/portfolio/my")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "List current freelancer portfolio items")
    public ResponseEntity<ApiResponse<List<PortfolioItemDto>>> myPortfolio(
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(profileService.myPortfolio(principal.getId())));
    }

    @PostMapping("/portfolio")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Add portfolio item to current freelancer profile")
    public ResponseEntity<ApiResponse<PortfolioItemDto>> addPortfolio(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @Valid @RequestBody PortfolioItemRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(profileService.addPortfolioItem(principal.getId(), req), "Portfolio item added"));
    }

    @DeleteMapping("/portfolio/{itemId}")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Delete own portfolio item")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> deletePortfolio(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long itemId
    ) {
        profileService.deletePortfolioItem(principal.getId(), itemId);
        return ResponseEntity.ok(ApiResponse.success(Map.of("deleted", true), "Portfolio item deleted"));
    }
}
