package com.employeemanagement.model;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "engagement_surveys")
@Data
public class EngagementSurvey {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "survey_id", unique = true)
    private String surveyId;
    
    private String title;
    private String description;
    
    @Column(name = "survey_type")
    private String surveyType; // PULSE, ANNUAL, ONBOARDING, EXIT
    
    @Column(name = "frequency")
    private String frequency; // MONTHLY, QUARTERLY, BIANNUAL, ANNUAL
    
    @Column(name = "start_date")
    private LocalDate startDate;
    
    @Column(name = "end_date")
    private LocalDate endDate;
    
    @Column(name = "anonymous")
    private Boolean anonymous = false;
    
    @Column(name = "questions", length = 5000)
    private String questions; // JSON format
    
    @Column(name = "target_department")
    private String targetDepartment; // ALL or specific department
    
    @Column(name = "status")
    private String status = "DRAFT"; // DRAFT, ACTIVE, CLOSED, ARCHIVED
    
    @Column(name = "participation_rate")
    private Double participationRate;
    
    @Column(name = "average_score")
    private Double averageScore;
    
    @Column(name = "created_by")
    private String createdBy;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
}