package com.skillbridge.repository;

import com.skillbridge.entity.FreelancerSkill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FreelancerSkillRepository extends JpaRepository<FreelancerSkill, Long> {
    List<FreelancerSkill> findByFreelancerId(Long freelancerId);
    Optional<FreelancerSkill> findByFreelancerIdAndSkillId(Long freelancerId, Long skillId);
    void deleteByFreelancerIdAndSkillId(Long freelancerId, Long skillId);
}
