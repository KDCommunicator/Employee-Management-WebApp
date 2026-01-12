package com.employeemanagement.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "performance_reviews")
public class PerformanceReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "review_id", unique = true)
    private String reviewId;

    @Column(name = "employee_id", nullable = false)
    private String employeeId;

    @Column(name = "review_period")
    private String reviewPeriod;

    @Column(name = "review_date")
    private LocalDate reviewDate;

    @Column(name = "reviewer_id")
    private String reviewerId;

    @Column(name = "reviewer_name")
    private String reviewerName;

    @Column(name = "quality_of_work")
    private Double qualityOfWork;

    @Column(name = "productivity")
    private Double productivity;

    @Column(name = "attendance_punctuality")
    private Double attendancePunctuality;

    @Column(name = "teamwork")
    private Double teamwork;

    @Column(name = "communication")
    private Double communication;

    @Column(name = "initiative")
    private Double initiative;

    @Column(name = "problem_solving")
    private Double problemSolving;

    @Column(name = "adaptability")
    private Double adaptability;

    @Column(name = "technical_skills")
    private Double technicalSkills;

    @Column(name = "overall_rating")
    private Double overallRating;

    @Column(name = "rating_scale")
    private String ratingScale = "1-5";

    @Column(name = "strengths", length = 2000)
    private String strengths;

    @Column(name = "areas_for_improvement", length = 2000)
    private String areasForImprovement;

    @Column(name = "goals", length = 2000)
    private String goals;

    @Column(name = "comments", length = 2000)
    private String comments;

    @Column(name = "employee_comments", length = 2000)
    private String employeeComments;

    @Column(name = "review_status")
    private String reviewStatus = "PENDING";

    @Column(name = "next_review_date")
    private LocalDate nextReviewDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Getters
    public Long getId() {
        return id;
    }

    public String getReviewId() {
        return reviewId;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public String getReviewPeriod() {
        return reviewPeriod;
    }

    public LocalDate getReviewDate() {
        return reviewDate;
    }

    public String getReviewerId() {
        return reviewerId;
    }

    public String getReviewerName() {
        return reviewerName;
    }

    public Double getQualityOfWork() {
        return qualityOfWork;
    }

    public Double getProductivity() {
        return productivity;
    }

    public Double getAttendancePunctuality() {
        return attendancePunctuality;
    }

    public Double getTeamwork() {
        return teamwork;
    }

    public Double getCommunication() {
        return communication;
    }

    public Double getInitiative() {
        return initiative;
    }

    public Double getProblemSolving() {
        return problemSolving;
    }

    public Double getAdaptability() {
        return adaptability;
    }

    public Double getTechnicalSkills() {
        return technicalSkills;
    }

    public Double getOverallRating() {
        return overallRating;
    }

    public String getRatingScale() {
        return ratingScale;
    }

    public String getStrengths() {
        return strengths;
    }

    public String getAreasForImprovement() {
        return areasForImprovement;
    }

    public String getGoals() {
        return goals;
    }

    public String getComments() {
        return comments;
    }

    public String getEmployeeComments() {
        return employeeComments;
    }

    public String getReviewStatus() {
        return reviewStatus;
    }

    public LocalDate getNextReviewDate() {
        return nextReviewDate;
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

    public void setReviewId(String reviewId) {
        this.reviewId = reviewId;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public void setReviewPeriod(String reviewPeriod) {
        this.reviewPeriod = reviewPeriod;
    }

    public void setReviewDate(LocalDate reviewDate) {
        this.reviewDate = reviewDate;
    }

    public void setReviewerId(String reviewerId) {
        this.reviewerId = reviewerId;
    }

    public void setReviewerName(String reviewerName) {
        this.reviewerName = reviewerName;
    }

    public void setQualityOfWork(Double qualityOfWork) {
        this.qualityOfWork = qualityOfWork;
    }

    public void setProductivity(Double productivity) {
        this.productivity = productivity;
    }

    public void setAttendancePunctuality(Double attendancePunctuality) {
        this.attendancePunctuality = attendancePunctuality;
    }

    public void setTeamwork(Double teamwork) {
        this.teamwork = teamwork;
    }

    public void setCommunication(Double communication) {
        this.communication = communication;
    }

    public void setInitiative(Double initiative) {
        this.initiative = initiative;
    }

    public void setProblemSolving(Double problemSolving) {
        this.problemSolving = problemSolving;
    }

    public void setAdaptability(Double adaptability) {
        this.adaptability = adaptability;
    }

    public void setTechnicalSkills(Double technicalSkills) {
        this.technicalSkills = technicalSkills;
    }

    public void setOverallRating(Double overallRating) {
        this.overallRating = overallRating;
    }

    public void setRatingScale(String ratingScale) {
        this.ratingScale = ratingScale;
    }

    public void setStrengths(String strengths) {
        this.strengths = strengths;
    }

    public void setAreasForImprovement(String areasForImprovement) {
        this.areasForImprovement = areasForImprovement;
    }

    public void setGoals(String goals) {
        this.goals = goals;
    }

    public void setComments(String comments) {
        this.comments = comments;
    }

    public void setEmployeeComments(String employeeComments) {
        this.employeeComments = employeeComments;
    }

    public void setReviewStatus(String reviewStatus) {
        this.reviewStatus = reviewStatus;
    }

    public void setNextReviewDate(LocalDate nextReviewDate) {
        this.nextReviewDate = nextReviewDate;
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
        // Calculate overall rating
        if (qualityOfWork != null && productivity != null && attendancePunctuality != null) {
            this.overallRating = (qualityOfWork + productivity + attendancePunctuality +
                    teamwork + communication + initiative + problemSolving +
                    adaptability + technicalSkills) / 9.0;
        }
    }
}