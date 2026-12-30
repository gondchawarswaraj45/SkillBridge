package com.skillbridge.repository;

import com.skillbridge.entity.TaskTimeLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskTimeLogRepository extends JpaRepository<TaskTimeLog, Long> {
    List<TaskTimeLog> findByProjectIdOrderByWorkDateDescCreatedAtDesc(Long projectId);
    List<TaskTimeLog> findByTaskIdOrderByWorkDateDesc(Long taskId);
}
