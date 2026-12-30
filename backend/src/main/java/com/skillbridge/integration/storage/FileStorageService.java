package com.skillbridge.integration.storage;

import com.skillbridge.integration.storage.StorageDtos.StoredFileMetadata;
import com.skillbridge.integration.storage.StorageDtos.StoredFileResource;
import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {
    StoredFileMetadata store(MultipartFile file, String folder, Long ownerUserId);
    StoredFileResource load(String storageKey);
    void delete(String storageKey);
    String getProviderName();
}
