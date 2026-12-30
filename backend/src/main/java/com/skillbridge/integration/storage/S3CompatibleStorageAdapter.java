package com.skillbridge.integration.storage;

import com.skillbridge.integration.storage.StorageDtos.StoredFileMetadata;
import com.skillbridge.integration.storage.StorageDtos.StoredFileResource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

/**
 * S3/R2/MinIO cloud storage adapter hook activated via skillbridge.storage.provider=s3.
 * Keeps cloud SDK dependencies out of local dev builds until AWS/R2 credentials are provisioned.
 */
@Service
@ConditionalOnProperty(name = "skillbridge.storage.provider", havingValue = "s3")
public class S3CompatibleStorageAdapter implements FileStorageService {

    private final String bucket;
    private final String region;
    private final String endpoint;

    public S3CompatibleStorageAdapter(
            @Value("${skillbridge.storage.s3.bucket:}") String bucket,
            @Value("${skillbridge.storage.s3.region:ap-south-1}") String region,
            @Value("${skillbridge.storage.s3.endpoint:}") String endpoint
    ) {
        this.bucket = bucket;
        this.region = region;
        this.endpoint = endpoint;
    }

    @Override
    public StoredFileMetadata store(MultipartFile file, String folder, Long ownerUserId) {
        throw new UnsupportedOperationException(
                "S3 storage adapter selected (bucket=" + bucket + ", region=" + region + ", endpoint=" + endpoint
                        + ") — configure AWS SDK v2 S3Client bean for cloud uploads.");
    }

    @Override
    public StoredFileResource load(String storageKey) {
        throw new UnsupportedOperationException("S3 storage adapter requires AWS SDK v2 S3Client configuration.");
    }

    @Override
    public void delete(String storageKey) {
        throw new UnsupportedOperationException("S3 storage adapter requires AWS SDK v2 S3Client configuration.");
    }

    @Override
    public String getProviderName() {
        return "S3";
    }
}
