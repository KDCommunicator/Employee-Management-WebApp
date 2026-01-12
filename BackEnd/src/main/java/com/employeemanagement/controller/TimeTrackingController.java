package com.employeemanagement.controller;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.model.TimeTracking;
import com.employeemanagement.service.TimeTrackingService;

@RestController
@RequestMapping("/api/time-tracking")
public class TimeTrackingController {
    private static final Logger logger = LoggerFactory.getLogger(TimeTrackingController.class);

    @Autowired
    private TimeTrackingService timeTrackingService;

    @GetMapping
    public ResponseEntity<List<TimeTracking>> getAllTimeEntries() {
        logger.debug("GET /api/time-tracking requested");
        return ResponseEntity.ok(timeTrackingService.getAllTimeEntries());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TimeTracking> getTimeEntryById(@PathVariable Long id) {
        return timeTrackingService.getTimeEntryById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<TimeTracking> createTimeEntry(@RequestBody TimeTracking timeEntry) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(timeTrackingService.createTimeEntry(timeEntry));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TimeTracking> updateTimeEntry(@PathVariable Long id, @RequestBody TimeTracking timeEntry) {
        try {
            return ResponseEntity.ok(timeTrackingService.updateTimeEntry(id, timeEntry));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTimeEntry(@PathVariable Long id) {
        timeTrackingService.deleteTimeEntry(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<TimeTracking>> getEmployeeTimeEntries(
            @PathVariable String employeeId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        if (startDate != null && endDate != null) {
            return ResponseEntity
                    .ok(timeTrackingService.getEmployeeTimeEntriesByDateRange(employeeId, startDate, endDate));
        }
        return ResponseEntity.ok(timeTrackingService.getEmployeeTimeEntries(employeeId));
    }

    @GetMapping("/employee/{employeeId}/active")
    public ResponseEntity<List<TimeTracking>> getActiveEntries(@PathVariable String employeeId) {
        return ResponseEntity.ok(timeTrackingService.getActiveEntries(employeeId));
    }

    @GetMapping("/employee/{employeeId}/stats")
    public ResponseEntity<Map<String, Object>> getStats(
            @PathVariable String employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDurationMinutes", timeTrackingService.getTotalDuration(employeeId, startDate, endDate));
        return ResponseEntity.ok(stats);
    }
}
