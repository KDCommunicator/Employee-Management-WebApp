package com.employeemanagement.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

@Entity
@Table(name = "survey_responses")
public class SurveyResponse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "survey_id", nullable = false)
    private Long surveyId;

    @Column(name = "employee_id", nullable = false)
    private String employeeId;

    @Column(name = "employee_name")
    private String employeeName;

    @Column(name = "department")
    private String department;

    @Column(name = "job_title")
    private String jobTitle;

    @Column(name = "overall_score")
    private Double overallScore;

    @Column(name = "anonymous", nullable = false)
    private Boolean anonymous = false;

    @Lob
    @Column(name = "responses", columnDefinition = "TEXT")
    private String responses;

    @Column(name = "submitted_at", nullable = false)
    private LocalDateTime submittedAt;

    @Column(name = "completion_time_minutes")
    private Integer completionTimeMinutes;

    @Column(name = "additional_comments", length = 2000)
    private String additionalComments;

    @Column(name = "status", nullable = false)
    private String status = "COMPLETED";

    @Column(name = "submission_ip")
    private String submissionIp;

    @Column(name = "device_type")
    private String deviceType;

    @Column(name = "is_anonymous_aggregated", nullable = false)
    private Boolean isAnonymousAggregated = false;

    @Column(name = "last_modified_at")
    private LocalDateTime lastModifiedAt;

    public SurveyResponse() {
        this.submittedAt = LocalDateTime.now();
        this.lastModifiedAt = LocalDateTime.now();
    }

    public SurveyResponse(Long surveyId, String employeeId) {
        this();
        this.surveyId = surveyId;
        this.employeeId = employeeId;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getSurveyId() {
        return surveyId;
    }

    public void setSurveyId(Long surveyId) {
        this.surveyId = surveyId;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public String getEmployeeName() {
        return employeeName;
    }

    public void setEmployeeName(String employeeName) {
        this.employeeName = employeeName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public Double getOverallScore() {
        return overallScore;
    }

    public void setOverallScore(Double overallScore) {
        this.overallScore = overallScore;
    }

    public Boolean getAnonymous() {
        return anonymous;
    }

    public void setAnonymous(Boolean anonymous) {
        this.anonymous = anonymous;
    }

    public String getResponses() {
        return responses;
    }

    public void setResponses(String responses) {
        this.responses = responses;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }

    public Integer getCompletionTimeMinutes() {
        return completionTimeMinutes;
    }

    public void setCompletionTimeMinutes(Integer completionTimeMinutes) {
        this.completionTimeMinutes = completionTimeMinutes;
    }

    public String getAdditionalComments() {
        return additionalComments;
    }

    public void setAdditionalComments(String additionalComments) {
        this.additionalComments = additionalComments;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getSubmissionIp() {
        return submissionIp;
    }

    public void setSubmissionIp(String submissionIp) {
        this.submissionIp = submissionIp;
    }

    public String getDeviceType() {
        return deviceType;
    }

    public void setDeviceType(String deviceType) {
        this.deviceType = deviceType;
    }

    public Boolean getIsAnonymousAggregated() {
        return isAnonymousAggregated;
    }

    public void setIsAnonymousAggregated(Boolean isAnonymousAggregated) {
        this.isAnonymousAggregated = isAnonymousAggregated;
    }

    public LocalDateTime getLastModifiedAt() {
        return lastModifiedAt;
    }

    public void setLastModifiedAt(LocalDateTime lastModifiedAt) {
        this.lastModifiedAt = lastModifiedAt;
    }

    @PreUpdate
    public void preUpdate() {
        this.lastModifiedAt = LocalDateTime.now();
    }

    @Override
    public String toString() {
        return "SurveyResponse{" +
                "id=" + id +
                ", surveyId=" + surveyId +
                ", employeeId='" + employeeId + '\'' +
                ", employeeName='" + (anonymous ? "ANONYMOUS" : employeeName) + '\'' +
                ", overallScore=" + overallScore +
                ", anonymous=" + anonymous +
                ", submittedAt=" + submittedAt +
                ", status='" + status + '\'' +
                '}';
    }
}