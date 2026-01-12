package com.employeemanagement.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

@Entity
@Table(name = "time_tracking")
public class TimeTracking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "employee_id", nullable = false)
    private String employeeId;
    
    @Column(name = "task_id")
    private Long taskId;
    
    @Column(name = "project_id")
    private String projectId;
    
    @Column(name = "date")
    private LocalDate date;
    
    @Column(name = "start_time")
    private LocalTime startTime;
    
    @Column(name = "end_time")
    private LocalTime endTime;
    
    @Column(name = "duration_minutes")
    private Integer durationMinutes;
    
    @Column(name = "activity_type")
    private String activityType;
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "billable")
    private Boolean billable = true;
    
    @Column(name = "billing_rate")
    private Double billingRate;
    
    @Column(name = "total_amount")
    private Double totalAmount;
    
    @Column(name = "status")
    private String status = "ACTIVE";
    
    @Column(name = "tags")
    private String tags;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    // Getters
    public Long getId() { return id; }
    public String getEmployeeId() { return employeeId; }
    public Long getTaskId() { return taskId; }
    public String getProjectId() { return projectId; }
    public LocalDate getDate() { return date; }
    public LocalTime getStartTime() { return startTime; }
    public LocalTime getEndTime() { return endTime; }
    public Integer getDurationMinutes() { return durationMinutes; }
    public String getActivityType() { return activityType; }
    public String getDescription() { return description; }
    public Boolean getBillable() { return billable; }
    public Double getBillingRate() { return billingRate; }
    public Double getTotalAmount() { return totalAmount; }
    public String getStatus() { return status; }
    public String getTags() { return tags; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    // Setters
    public void setId(Long id) { this.id = id; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }
    public void setTaskId(Long taskId) { this.taskId = taskId; }
    public void setProjectId(String projectId) { this.projectId = projectId; }
    public void setDate(LocalDate date) { this.date = date; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }
    public void setEndTime(LocalTime endTime) { this.endTime = endTime; }
    public void setDurationMinutes(Integer durationMinutes) { this.durationMinutes = durationMinutes; }
    public void setActivityType(String activityType) { this.activityType = activityType; }
    public void setDescription(String description) { this.description = description; }
    public void setBillable(Boolean billable) { this.billable = billable; }
    public void setBillingRate(Double billingRate) { this.billingRate = billingRate; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
    public void setStatus(String status) { this.status = status; }
    public void setTags(String tags) { this.tags = tags; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    @PrePersist
    @PreUpdate
    public void calculateValues() {
        if (startTime != null && endTime != null) {
            this.durationMinutes = (int) java.time.Duration.between(startTime, endTime).toMinutes();
        }
        if (durationMinutes != null && billingRate != null && billable) {
            this.totalAmount = (durationMinutes / 60.0) * billingRate;
        }
        this.updatedAt = LocalDateTime.now();
    }
}