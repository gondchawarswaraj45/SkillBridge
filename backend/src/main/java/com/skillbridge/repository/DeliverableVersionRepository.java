package com.skillbridge.repository;

import com.skillbridge.entity.DeliverableVersion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DeliverableVersionRepository extends JpaRepository<DeliverableVersion, Long> {
    List<DeliverableVersion> findByDeliverableIdOrderByUploadedAtDescIdDesc(Long deliverableId);
    Optional<DeliverableVersion> findFirstByDeliverableIdOrderByUploadedAtDescIdDesc(Long deliverableId);
    boolean existsByDeliverableIdAndVersionNumberIgnoreCase(Long deliverableId, String versionNumber);
}
