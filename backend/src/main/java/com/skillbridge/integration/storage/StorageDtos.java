package com.skillbridge.integration.storage;

import org.springframework.core.io.Resource;

import java.math.BigDecimal;
import java.time.Instant;

public final class StorageDtos {

    private StorageDtos() {}

    public record StoredFileMetadata(
            String storageKey,
            String fileName,
            String contentType,
            long sizeBytes,
            String fileSizeLabel,
            String folder,
            String downloadUrl,
            String provider,
            Instant uploadedAt
    ) {}

    public record StoredFileResource(
            Resource resource,
            String fileName,
            String contentType,
            long sizeBytes
    ) {}

    public record InvoiceDto(
            String invoiceNumber,
            Long transactionId,
            Long projectId,
            String projectTitle,
            String milestoneTitle,
            String txnType,
            String status,
            String referenceCode,
            String payerName,
            String payerEmail,
            String payeeName,
            String payeeEmail,
            BigDecimal grossAmount,
            BigDecimal platformFee,
            BigDecimal netAmount,
            String currency,
            Instant issuedAt,
            String printableHtmlUrl,
            String downloadUrl
    ) {}
}
