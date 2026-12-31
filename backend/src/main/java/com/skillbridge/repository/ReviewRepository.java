package com.skillbridge.repository;

import com.skillbridge.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByProjectIdAndReviewerIdAndReviewedUserId(Long projectId, Long reviewerId, Long reviewedUserId);
    List<Review> findByReviewedUserIdAndModeratedStatusOrderByCreatedAtDescIdDesc(Long reviewedUserId, String status);
    List<Review> findAllByOrderByCreatedAtDescIdDesc();
}
