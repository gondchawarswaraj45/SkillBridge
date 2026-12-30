package com.skillbridge.marketplace;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.dto.response.PageResponse;
import com.skillbridge.marketplace.ContractDtos.ContractResponse;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Contracts & Hiring", description = "Accept proposals into contracts with automatic baseline, budget & milestones")
public class ContractController {

    private final ContractService contractService;

    @PutMapping("/proposals/{proposalId}/accept")
    @PreAuthorize("hasRole('CLIENT')")
    @Operation(summary = "Atomically accept proposal, establish contract, lock baseline, init budget & 3 milestones")
    public ResponseEntity<ApiResponse<ContractResponse>> acceptProposal(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long proposalId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(
                        contractService.acceptProposal(principal.getId(), proposalId),
                        "Proposal accepted; contract, baseline, budget & starter milestones initialized"));
    }

    @GetMapping("/contracts/my")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "List authenticated user's contracts (or all for Admin)")
    public ResponseEntity<ApiResponse<PageResponse<ContractResponse>>> myContracts(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                contractService.myContracts(principal.getId(), principal.getRole(), page, size)));
    }

    @GetMapping("/contracts/{contractId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get contract details (participants or read-only Admin)")
    public ResponseEntity<ApiResponse<ContractResponse>> getById(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long contractId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                contractService.getById(principal.getId(), principal.getRole(), contractId)));
    }

    @PutMapping("/contracts/{contractId}/sign")
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Assigned freelancer countersigns the contract")
    public ResponseEntity<ApiResponse<ContractResponse>> sign(
            @AuthenticationPrincipal CustomUserPrincipal principal,
            @PathVariable Long contractId
    ) {
        return ResponseEntity.ok(ApiResponse.success(
                contractService.signByFreelancer(principal.getId(), contractId),
                "Contract countersigned"));
    }
}
