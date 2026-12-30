package com.skillbridge.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "project_resources")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "member_name", nullable = false, length = 120)
    private String memberName;

    @Column(name = "role_title", nullable = false, length = 120)
    private String roleTitle;

    @Column(name = "availability_percent", nullable = false)
    @Builder.Default
    private int availabilityPercent = 100;

    @Column(name = "weekly_capacity_hours", nullable = false)
    @Builder.Default
    private int weeklyCapacityHours = 40;
}
