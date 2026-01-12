package com.employeemanagement.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.model.JobApplication;
import com.employeemanagement.service.JobApplicationService;

@RestController
@RequestMapping("/api/job-applications")
@CrossOrigin(origins = "http://localhost:3000")
public class JobApplicationController {

    @Autowired
    private JobApplicationService jobApplicationService;

    @PostMapping
    public ResponseEntity<?> apply(@RequestBody JobApplication application) {
        try {
            return ResponseEntity.ok(jobApplicationService.apply(application));
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/position/{positionId}")
    public ResponseEntity<List<JobApplication>> getByPosition(@PathVariable Long positionId) {
        return ResponseEntity.ok(jobApplicationService.getApplicationsByPosition(positionId));
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<JobApplication>> getByEmployee(@PathVariable String employeeId) {
        return ResponseEntity.ok(jobApplicationService.getApplicationsByEmployee(employeeId));
    }

    @GetMapping("/check")
    public ResponseEntity<Boolean> checkApplication(
            @RequestParam Long positionId,
            @RequestParam String employeeId) {
        return ResponseEntity.ok(jobApplicationService.hasApplied(positionId, employeeId));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody String status) {
        try {
            return ResponseEntity.ok(jobApplicationService.updateStatus(id, status));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
