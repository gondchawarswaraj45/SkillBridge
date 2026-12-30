package com.skillbridge.repository;

import com.skillbridge.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SkillRepository extends JpaRepository<Skill, Long> {
    List<Skill> findByActiveTrueOrderByNameAsc();
    List<Skill> findByCategoryIdAndActiveTrueOrderByNameAsc(Long categoryId);
    Optional<Skill> findByNameIgnoreCase(String name);
}
