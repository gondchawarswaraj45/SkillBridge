package com.skillbridge.repository;

import com.skillbridge.entity.ProjectExpense;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectExpenseRepository extends JpaRepository<ProjectExpense, Long> {
    List<ProjectExpense> findByProjectIdOrderByExpenseDateDesc(Long projectId);
}
