package com.employeemanagement.controller;

import java.time.YearMonth;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.service.AnalyticsService;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    // Allowed to all authenticated users (Employees, admins, etc)
    @GetMapping("/dashboard")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(analyticsService.getDashboardStats());
    }

    @GetMapping("/dashboard/employee/{employeeId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getEmployeeDashboardStats(@PathVariable String employeeId) {
        return ResponseEntity.ok(analyticsService.getEmployeeDashboardStats(employeeId));
    }

    @GetMapping("/strategic")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getStrategicInsights() {
        return ResponseEntity.ok(analyticsService.getStrategicInsights());
    }

    // Role-restricted endpoints -> Now open to all authenticated users
    @GetMapping("/attendance")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getAttendanceAnalytics(
            @RequestParam(defaultValue = "last_month") String period) {
        return ResponseEntity.ok(analyticsService.getAttendanceAnalytics(period));
    }

    @GetMapping("/performance")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getPerformanceAnalytics() {
        return ResponseEntity.ok(analyticsService.getPerformanceAnalytics());
    }

    @GetMapping("/tasks")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getTaskAnalytics(
            @RequestParam(required = false) String employeeId,
            @RequestParam(defaultValue = "monthly") String period) {
        return ResponseEntity.ok(analyticsService.getTaskAnalytics(employeeId, period));
    }

    // Revenue Endpoint Placeholder to suppress frontend empty array expectation if
    // needed
    // (Optional, not strictly required but safer)

    @GetMapping("/payroll")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getPayrollAnalytics(
            @RequestParam(required = false) String month) {
        YearMonth yearMonth = null;
        if (month != null && !month.isEmpty()) {
            try {
                yearMonth = YearMonth.parse(month);
            } catch (Exception e) {
                // Return bad request or ignore
            }
        }
        return ResponseEntity.ok(analyticsService.getPayrollAnalytics(yearMonth));
    }

    @GetMapping("/time-tracking")
    public ResponseEntity<Map<String, Object>> getTimeTrackingAnalytics(
            @RequestParam(defaultValue = "MONTHLY") String period) {
        return ResponseEntity.ok(analyticsService.getTimeTrackingAnalytics(period));
    }

    @PostMapping("/reports/generate")
    public ResponseEntity<Map<String, Object>> generateReport(
            @RequestParam String reportType,
            @RequestBody Map<String, String> filters) {
        return ResponseEntity.ok(analyticsService.generateReport(reportType, filters));
    }

    @GetMapping("/reports/types")
    public ResponseEntity<Map<String, String>> getReportTypes() {
        Map<String, String> reportTypes = new HashMap<>();
        reportTypes.put("ATTENDANCE_SUMMARY", "Attendance Summary Report");
        reportTypes.put("PAYROLL_SUMMARY", "Payroll Summary Report");
        reportTypes.put("PERFORMANCE_SUMMARY", "Performance Summary Report");
        reportTypes.put("TASK_SUMMARY", "Task Summary Report");
        reportTypes.put("EMPLOYEE_DEMOGRAPHICS", "Employee Demographics Report");
        return ResponseEntity.ok(reportTypes);
    }
}