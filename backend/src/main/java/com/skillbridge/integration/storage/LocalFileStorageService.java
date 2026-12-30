package com.skillbridge.integration.storage;

import com.skillbridge.exception.BadRequestException;
import com.skillbridge.exception.ResourceNotFoundException;
import com.skillbridge.integration.storage.StorageDtos.StoredFileMetadata;
import com.skillbridge.integration.storage.StorageDtos.StoredFileResource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
@ConditionalOnProperty(name = "skillbridge.storage.provider", havingValue = "local", matchIfMissing = true)
public class LocalFileStorageService implements FileStorageService {

    private static final Set<String> ALLOWED_FOLDERS = Set.of(
            "resumes", "avatars", "portfolio", "deliverables", "attachments", "bug-screenshots", "invoices"
    );
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "pdf", "doc", "docx", "txt", "md", "csv", "json", "png", "jpg", "jpeg", "webp", "zip"
    );
    private static final DateTimeFormatter DATE_DIR = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final Path rootDir;
    private final long maxSizeBytes;

    public LocalFileStorageService(
            @Value("${skillbridge.storage.local-dir:./uploads}") String localDir,
            @Value("${skillbridge.storage.max-size-bytes:10485760}") long maxSizeBytes
    ) {
        this.rootDir = Paths.get(localDir).toAbsolutePath().normalize();
        this.maxSizeBytes = maxSizeBytes;
        try {
            Files.createDirectories(this.rootDir);
        } catch (IOException ex) {
            throw new IllegalStateException("Could not initialize local upload directory: " + this.rootDir, ex);
        }
    }

    @Override
    public StoredFileMetadata store(MultipartFile file, String folder, Long ownerUserId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Uploaded file must not be empty");
        }
        if (file.getSize() > maxSizeBytes) {
            throw new BadRequestException("File exceeds maximum allowed size of " + formatSize(maxSizeBytes));
        }

        String safeFolder = normalizeFolder(folder);
        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.bin";
        String baseName = Paths.get(originalName).getFileName().toString();
        String ext = extractExtension(baseName);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BadRequestException("File extension '." + ext + "' is not allowed");
        }

        String slug = sanitizeSlug(baseName, ext);
        String datePart = LocalDate.now(ZoneOffset.UTC).format(DATE_DIR);
        String storageKey = safeFolder + "/" + datePart + "/"
                + UUID.randomUUID().toString().replace("-", "").substring(0, 12)
                + "-" + slug + "." + ext;

        Path destination = resolveSafe(storageKey);
        try {
            Files.createDirectories(destination.getParent());
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, destination, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to store uploaded file", ex);
        }

        String contentType = file.getContentType() != null && !file.getContentType().isBlank()
                ? file.getContentType()
                : "application/octet-stream";
        String encodedKey = URLEncoder.encode(storageKey, StandardCharsets.UTF_8);

        return new StoredFileMetadata(
                storageKey,
                baseName,
                contentType,
                file.getSize(),
                formatSize(file.getSize()),
                safeFolder,
                "/api/v1/files/download?key=" + encodedKey,
                getProviderName(),
                Instant.now()
        );
    }

    @Override
    public StoredFileResource load(String storageKey) {
        Path path = resolveSafe(storageKey);
        if (!Files.exists(path) || !Files.isRegularFile(path)) {
            throw new ResourceNotFoundException("File not found for key: " + storageKey);
        }
        try {
            Resource resource = new UrlResource(path.toUri());
            String contentType = Files.probeContentType(path);
            if (contentType == null) contentType = "application/octet-stream";
            return new StoredFileResource(resource, path.getFileName().toString(), contentType, Files.size(path));
        } catch (MalformedURLException ex) {
            throw new ResourceNotFoundException("Invalid file resource path");
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read file metadata", ex);
        }
    }

    @Override
    public void delete(String storageKey) {
        Path path = resolveSafe(storageKey);
        try {
            if (!Files.deleteIfExists(path)) {
                throw new ResourceNotFoundException("File not found for key: " + storageKey);
            }
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to delete file", ex);
        }
    }

    @Override
    public String getProviderName() {
        return "LOCAL";
    }

    private String normalizeFolder(String folder) {
        String safe = (folder == null || folder.isBlank()) ? "attachments" : folder.trim().toLowerCase(Locale.ROOT);
        if (!ALLOWED_FOLDERS.contains(safe)) {
            throw new BadRequestException("Unsupported upload folder: " + safe);
        }
        return safe;
    }

    private Path resolveSafe(String storageKey) {
        if (storageKey == null || storageKey.isBlank() || storageKey.contains("..") || storageKey.contains("\\")) {
            throw new BadRequestException("Invalid storage key");
        }
        String trimmed = storageKey.startsWith("/") ? storageKey.substring(1) : storageKey;
        Path resolved = rootDir.resolve(trimmed).normalize().toAbsolutePath();
        if (!resolved.startsWith(rootDir)) {
            throw new BadRequestException("Path traversal detected in storage key");
        }
        return resolved;
    }

    private String extractExtension(String filename) {
        int idx = filename.lastIndexOf('.');
        if (idx < 0 || idx == filename.length() - 1) return "";
        return filename.substring(idx + 1).toLowerCase(Locale.ROOT);
    }

    private String sanitizeSlug(String filename, String ext) {
        String raw = ext.isEmpty() ? filename : filename.substring(0, filename.length() - ext.length() - 1);
        String cleaned = raw.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9_-]+", "-").replaceAll("^-+|-+$", "");
        if (cleaned.isEmpty()) return "file";
        return cleaned.length() > 40 ? cleaned.substring(0, 40) : cleaned;
    }

    private String formatSize(long bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return String.format(Locale.ROOT, "%.1f KB", bytes / 1024.0);
        return String.format(Locale.ROOT, "%.2f MB", bytes / (1024.0 * 1024.0));
    }
}
