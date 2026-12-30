package com.skillbridge.marketplace;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.entity.ProposalStatus;
import com.skillbridge.marketplace.ProposalDtos.*;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Proposals & Bidding", description = "Submit, shortlist, reject, and withdraw project proposals")
public class ProposalController {

    private final ProposalService proposalService;

    @PostMapping("/projects/{projectId}/proposals")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Submit a proposal to an OPEN project")
    public ResponseEntity<ApiResponse<ProposalResponse>> submit(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long projectId,
            @Valid @RequestBody SubmitProposalRequest req
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(proposalService.submit(principal.getId(), projectId, req), "Proposal submitted"));
    }

    @GetMapping("/projects/{projectId}/proposals")
    @PreAuthorize("hasAnyRole('CLIENT','ADMIN')")
    @Operation(summary = "List proposals submitted to a project (owning Client or Admin)")
    public ResponseEntity<ApiResponse<List<ProposalResponse>>> listForProject(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long projectId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                proposalService.listForProject(principal.getId(), principal.getRole(), projectId)));
    }

    @GetMapping("/proposals/my")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "List proposals submitted by authenticated freelancer")
    public ResponseEntity<ApiResponse<PageResponse<ProposalResponse>>> myProposals(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(proposalService.myProposals(principal.getId(), page, size)));
    }

    @PutMapping("/proposals/{proposalId}/shortlist")
    @PreAuthorize("hasRole('CLIENT')")
    @Operation(summary = "Shortlist a proposal")
    public ResponseEntity<ApiResponse<ProposalResponse>> shortlist(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long proposalId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                proposalService.updateStatusByClient(principal.getId(), proposalId, ProposalStatus.SHORTLISTED),
                "Proposal shortlisted"));
    }

    @PutMapping("/proposals/{proposalId}/reject")
    @PreAuthorize("hasRole('CLIENT')")
    @Operation(summary = "Reject a proposal")
    public ResponseEntity<ApiResponse<ProposalResponse>> reject(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long proposalId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                proposalService.updateStatusByClient(principal.getId(), proposalId, ProposalStatus.REJECTED),
                "Proposal rejected"));
    }

    @PutMapping("/proposals/{proposalId}/withdraw")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Withdraw own proposal")
    public ResponseEntity<ApiResponse<ProposalResponse>> withdraw(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long proposalId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                proposalService.withdraw(principal.getId(), proposalId),
                "Proposal withdrawn"));
    }
}
