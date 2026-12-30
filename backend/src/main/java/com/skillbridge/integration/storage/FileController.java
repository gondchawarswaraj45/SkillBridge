package com.skillbridge.integration.storage;

import com.skillbridge.dto.response.ApiResponse;
import com.skillbridge.entity.UserRole;
import com.skillbridge.integration.storage.StorageDtos.StoredFileMetadata;
import com.skillbridge.integration.storage.StorageDtos.StoredFileResource;
import com.skillbridge.security.CustomUserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
@Tag(name = "Files & Storage", description = "Multipart uploads/downloads with path-traversal protection & Local/S3 abstraction")
public class FileController {

    private final FileStorageService storageService;
    private final JdbcTemplate jdbcTemplate;

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload a file into an allowlisted folder (resumes, avatars, portfolio, deliverables, attachments, bug-screenshots)")
    public ResponseEntity<ApiResponse<StoredFileMetadata>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "attachments") String folder,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        StoredFileMetadata meta = storageService.store(file, folder, principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(meta, "File uploaded successfully"));
    }

    @PostMapping(value = "/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('FREELANCER')")
    @Operation(summary = "Upload Freelancer resume and update freelancer_profiles.resume_url")
    public ResponseEntity<ApiResponse<StoredFileMetadata>> uploadResume(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        StoredFileMetadata meta = storageService.store(file, "resumes", principal.getId());
        jdbcTemplate.update(
                "UPDATE freelancer_profiles SET resume_url = ? WHERE user_id = ?",
                meta.downloadUrl(), principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(meta, "Resume uploaded and profile updated"));
    }

    @PostMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload profile avatar and update users.avatar_url")
    public ResponseEntity<ApiResponse<StoredFileMetadata>> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        StoredFileMetadata meta = storageService.store(file, "avatars", principal.getId());
        jdbcTemplate.update(
                "UPDATE users SET avatar_url = ? WHERE id = ?",
                meta.downloadUrl(), principal.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(meta, "Avatar uploaded and profile updated"));
    }

    @GetMapping("/download")
    @Operation(summary = "Download stored file safely with attachment & nosniff headers")
    public ResponseEntity<Resource> download(@RequestParam("key") String key) {
        StoredFileResource fileRes = storageService.load(key);
        String safeFileName = fileRes.fileName().replaceAll("[^a-zA-Z0-9._-]", "_");
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(fileRes.contentType()))
                .contentLength(fileRes.sizeBytes())
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + safeFileName + "\"")
                .header("X-Content-Type-Options", "nosniff")
                .body(fileRes.resource());
    }

    @DeleteMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Delete a stored file by storage key (Admin only)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> delete(
            @RequestParam("key") String key,
            @AuthenticationPrincipal CustomUserPrincipal principal
    ) {
        storageService.delete(key);
        return ResponseEntity.ok(ApiResponse.success(
                Map.of("deletedKey", key, "deletedByRole", UserRole.ADMIN.name()),
                "File deleted"));
    }
}
