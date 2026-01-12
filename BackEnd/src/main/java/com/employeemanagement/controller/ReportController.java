package com.employeemanagement.controller;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.service.TrainingService;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private TrainingService trainingService;

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getReportSummary(
            @RequestParam(defaultValue = "attendance") String type,
            @RequestParam(defaultValue = "month") String range) {

        Map<String, Object> report = new HashMap<>();

        if ("training".equals(type)) {
            report.put("data", trainingService.getTrainingAnalytics());
        } else if ("payroll".equals(type)) {
            // Mocking for now as PayrollService might not have direct analytics yet
            Map<String, Object> payrollData = new HashMap<>();
            payrollData.put("totalExpenses", 150000.0);
            payrollData.put("avgSalary", 5500.0);
            report.put("data", payrollData);
        } else {
            // Default/Attendance mock
            List<Map<String, Object>> attendanceData = new ArrayList<>();
            attendanceData.add(createMap("month", "Jan", "present", 95, "late", 3, "absent", 2));
            attendanceData.add(createMap("month", "Feb", "present", 92, "late", 5, "absent", 3));
            report.put("data", attendanceData);
        }

        return ResponseEntity.ok(report);
    }

    private Map<String, Object> createMap(Object... keysValues) {
        Map<String, Object> map = new HashMap<>();
        for (int i = 0; i < keysValues.length; i += 2) {
            map.put(keysValues[i].toString(), keysValues[i + 1]);
        }
        return map;
    }
}
