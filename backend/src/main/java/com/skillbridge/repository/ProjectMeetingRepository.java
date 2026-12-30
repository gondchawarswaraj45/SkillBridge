package com.skillbridge.repository;

import com.skillbridge.entity.ProjectMeeting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectMeetingRepository extends JpaRepository<ProjectMeeting, Long> {
    List<ProjectMeeting> findByProjectIdOrderByScheduledAtDescIdDesc(Long projectId);
    Optional<ProjectMeeting> findByRoomCodeIgnoreCase(String roomCode);
}
