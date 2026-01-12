package com.employeemanagement.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance")
public class Attendance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private String employeeId;

    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "day_of_week")
    private String dayOfWeek;

    @Column(name = "check_in")
    private LocalTime checkIn;

    @Column(name = "check_out")
    private LocalTime checkOut;

    @Column(name = "hours_worked")
    private Double hoursWorked;

    @Column(name = "break_time")
    private Double breakTime = 1.0;

    @Column(name = "overtime_hours")
    private Double overtimeHours;

    @Column(name = "status")
    private String status = "PRESENT";

    @Column(name = "leave_type")
    private String leaveType;

    @Column(name = "work_mode")
    private String workMode = "OFFICE";

    @Column(name = "location")
    private String location;

    @Column(name = "notes")
    private String notes;

    @Column(name = "late_minutes")
    private Integer lateMinutes;

    @Column(name = "early_departure_minutes")
    private Integer earlyDepartureMinutes;

    @Column(name = "recorded_at")
    private LocalDateTime recordedAt = LocalDateTime.now();

    // Getters
    public Long getId() {
        return id;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public LocalDate getDate() {
        return date;
    }

    public String getDayOfWeek() {
        return dayOfWeek;
    }

    public LocalTime getCheckIn() {
        return checkIn;
    }

    public LocalTime getCheckOut() {
        return checkOut;
    }

    public Double getHoursWorked() {
        return hoursWorked;
    }

    public Double getBreakTime() {
        return breakTime;
    }

    public Double getOvertimeHours() {
        return overtimeHours;
    }

    public String getStatus() {
        return status;
    }

    public String getLeaveType() {
        return leaveType;
    }

    public String getWorkMode() {
        return workMode;
    }

    public String getLocation() {
        return location;
    }

    public String getNotes() {
        return notes;
    }

    public Integer getLateMinutes() {
        return lateMinutes;
    }

    public Integer getEarlyDepartureMinutes() {
        return earlyDepartureMinutes;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public void setDayOfWeek(String dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public void setCheckIn(LocalTime checkIn) {
        this.checkIn = checkIn;
    }

    public void setCheckOut(LocalTime checkOut) {
        this.checkOut = checkOut;
    }

    public void setHoursWorked(Double hoursWorked) {
        this.hoursWorked = hoursWorked;
    }

    public void setBreakTime(Double breakTime) {
        this.breakTime = breakTime;
    }

    public void setOvertimeHours(Double overtimeHours) {
        this.overtimeHours = overtimeHours;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setLeaveType(String leaveType) {
        this.leaveType = leaveType;
    }

    public void setWorkMode(String workMode) {
        this.workMode = workMode;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public void setLateMinutes(Integer lateMinutes) {
        this.lateMinutes = lateMinutes;
    }

    public void setEarlyDepartureMinutes(Integer earlyDepartureMinutes) {
        this.earlyDepartureMinutes = earlyDepartureMinutes;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }

    @PrePersist
    @PreUpdate
    public void generateDefaults() {
        if (this.dayOfWeek == null && this.date != null) {
            this.dayOfWeek = this.date.getDayOfWeek().toString();
        }
    }
}