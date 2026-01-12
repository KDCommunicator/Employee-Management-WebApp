package com.employeemanagement.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

@Entity
@Table(name = "trainings")
public class Training {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Transient
    private List<String> selectedParticipantIds;

    @Column(name = "training_id", unique = true)
    private String trainingId;

    private String title;
    private String description;

    @Column(name = "training_type")
    private String trainingType;

    @Column(name = "category")
    private String category;

    @Column(name = "provider")
    private String provider;

    @Column(name = "trainer_name")
    private String trainerName;

    @Column(name = "trainer_email")
    private String trainerEmail;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "duration_hours")
    private Integer durationHours;

    @Column(name = "location")
    private String location;

    @Column(name = "max_participants")
    private Integer maxParticipants;

    @Column(name = "current_participants")
    private Integer currentParticipants = 0;

    @Column(name = "prerequisites")
    private String prerequisites;

    @Column(name = "materials")
    private String materials;

    @Column(name = "status")
    private String status = "UPCOMING";

    @Column(name = "cost")
    private Double cost;

    @Column(name = "budget_approved")
    private Boolean budgetApproved = false;

    @Column(name = "feedback_rating")
    private Double feedbackRating;

    @Column(name = "feedback_comments", length = 2000)
    private String feedbackComments;

    @Column(name = "created_by")
    private String createdBy;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Getters
    public Long getId() {
        return id;
    }

    public List<String> getSelectedParticipantIds() {
        return selectedParticipantIds;
    }

    public String getTrainingId() {
        return trainingId;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getTrainingType() {
        return trainingType;
    }

    public String getCategory() {
        return category;
    }

    public String getProvider() {
        return provider;
    }

    public String getTrainerName() {
        return trainerName;
    }

    public String getTrainerEmail() {
        return trainerEmail;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public Integer getDurationHours() {
        return durationHours;
    }

    public String getLocation() {
        return location;
    }

    public Integer getMaxParticipants() {
        return maxParticipants;
    }

    public Integer getCurrentParticipants() {
        return currentParticipants;
    }

    public String getPrerequisites() {
        return prerequisites;
    }

    public String getMaterials() {
        return materials;
    }

    public String getStatus() {
        return status;
    }

    public Double getCost() {
        return cost;
    }

    public Boolean getBudgetApproved() {
        return budgetApproved;
    }

    public Double getFeedbackRating() {
        return feedbackRating;
    }

    public String getFeedbackComments() {
        return feedbackComments;
    }

    public String getCreatedBy() {
        return createdBy;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setSelectedParticipantIds(List<String> selectedParticipantIds) {
        this.selectedParticipantIds = selectedParticipantIds;
    }

    public void setTrainingId(String trainingId) {
        this.trainingId = trainingId;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setTrainingType(String trainingType) {
        this.trainingType = trainingType;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public void setTrainerName(String trainerName) {
        this.trainerName = trainerName;
    }

    public void setTrainerEmail(String trainerEmail) {
        this.trainerEmail = trainerEmail;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public void setDurationHours(Integer durationHours) {
        this.durationHours = durationHours;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setMaxParticipants(Integer maxParticipants) {
        this.maxParticipants = maxParticipants;
    }

    public void setCurrentParticipants(Integer currentParticipants) {
        this.currentParticipants = currentParticipants;
    }

    public void setPrerequisites(String prerequisites) {
        this.prerequisites = prerequisites;
    }

    public void setMaterials(String materials) {
        this.materials = materials;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setCost(Double cost) {
        this.cost = cost;
    }

    public void setBudgetApproved(Boolean budgetApproved) {
        this.budgetApproved = budgetApproved;
    }

    public void setFeedbackRating(Double feedbackRating) {
        this.feedbackRating = feedbackRating;
    }

    public void setFeedbackComments(String feedbackComments) {
        this.feedbackComments = feedbackComments;
    }

    public void setCreatedBy(String createdBy) {
        this.createdBy = createdBy;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}