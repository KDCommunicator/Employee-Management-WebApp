package com.employeemanagement.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "activities")
@Data
public class Activity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String type; // TASK, ATTENDANCE, EMPLOYEE, PAYROLL, PERFORMANCE

    @Column(nullable = false)
    private String action; // CREATED, UPDATED, DELETED, COMPLETED, CHECKED_IN, etc.

    @Column(nullable = false)
    private String message;

    @Column(name = "employee_id")
    private String employeeId;

    @Column(name = "target_id")
    private String targetId; // ID of the related object (taskId, employeeId, etc.)

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Activity() {
    }

    public Activity(String type, String action, String message, String employeeId, String targetId) {
        this.type = type;
        this.action = action;
        this.message = message;
        this.employeeId = employeeId;
        this.targetId = targetId;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }
}
