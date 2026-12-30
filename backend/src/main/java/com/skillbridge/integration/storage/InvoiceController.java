package com.skillbridge.integration.storage;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.integration.storage.StorageDtos.InvoiceDto;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/invoices")
@RequiredArgsConstructor
@Tag(name = "Invoices & Receipts", description = "Structured invoice JSON and print-ready HTML/PDF receipts")
public class InvoiceController {

    private final InvoiceService invoiceService;

    @GetMapping("/projects/{projectId}")
    @PreAuthorize("@projectAccess.canView(#projectId, authentication)")
    @Operation(summary = "List invoices generated from project escrow/milestone transactions")
    public ResponseEntity<ApiResponse<List<InvoiceDto>>> listProjectInvoices(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(invoiceService.listProjectInvoices(projectId)));
    }

    @GetMapping("/transactions/{transactionId}")
    @Operation(summary = "Get structured invoice JSON (payer, payee, project participant, or Admin only)")
    public ResponseEntity<ApiResponse<InvoiceDto>> getInvoice(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        return ResponseEntity.ok(ApiResponse.success(invoiceService.getInvoice(transactionId, principal)));
    }

    @GetMapping(value = "/transactions/{transactionId}/html", produces = MediaType.TEXT_HTML_VALUE)
    @Operation(summary = "Render printable A4 HTML invoice (Save as PDF via browser)")
    public ResponseEntity<String> renderHtml(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        String html = invoiceService.renderPrintableHtml(transactionId, principal);
        return ResponseEntity.ok()
                .contentType(new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8))
                .header("X-Content-Type-Options", "nosniff")
                .body(html);
    }

    @GetMapping(value = "/transactions/{transactionId}/download", produces = MediaType.TEXT_HTML_VALUE)
    @Operation(summary = "Download printable HTML invoice receipt as an attachment")
    public ResponseEntity<String> downloadHtml(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        InvoiceDto meta = invoiceService.getInvoice(transactionId, principal);
        String html = invoiceService.renderPrintableHtml(transactionId, principal);
        return ResponseEntity.ok()
                .contentType(new MediaType(MediaType.TEXT_HTML, StandardCharsets.UTF_8))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + meta.invoiceNumber() + ".html\"")
                .header("X-Content-Type-Options", "nosniff")
                .body(html);
    }
}
