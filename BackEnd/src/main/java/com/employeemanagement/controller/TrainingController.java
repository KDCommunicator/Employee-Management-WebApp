package com.employeemanagement.controller;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.model.Training;
import com.employeemanagement.model.TrainingParticipant;
import com.employeemanagement.service.TrainingService;

@RestController
@RequestMapping("/api/trainings")
public class TrainingController {
    private static final Logger logger = LoggerFactory.getLogger(TrainingController.class);

    @Autowired
    private TrainingService trainingService;

    @GetMapping
    public ResponseEntity<List<Training>> getAllTrainings() {
        logger.debug("GET /api/trainings requested");
        return ResponseEntity.ok(trainingService.getAllTrainings());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Training> getTrainingById(@PathVariable Long id) {
        return trainingService.getTrainingById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Training> createTraining(@RequestBody Training training) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(trainingService.createTraining(training));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Training> updateTraining(@PathVariable Long id, @RequestBody Training training) {
        try {
            return ResponseEntity.ok(trainingService.updateTraining(id, training));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTraining(@PathVariable Long id) {
        trainingService.deleteTraining(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Training> cancelTraining(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(trainingService.cancelTraining(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}/participants")
    public ResponseEntity<List<TrainingParticipant>> getTrainingParticipants(@PathVariable Long id) {
        return ResponseEntity.ok(trainingService.getTrainingParticipants(id));
    }

    @PostMapping("/{id}/register")
    public ResponseEntity<TrainingParticipant> registerParticipant(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        String employeeId = request.get("employeeId");
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(trainingService.registerParticipant(id, employeeId));
    }

    @PutMapping("/{id}/participants/{participantId}")
    public ResponseEntity<TrainingParticipant> updateParticipantStatus(
            @PathVariable Long id,
            @PathVariable Long participantId,
            @RequestBody Map<String, String> request) {
        String attendanceStatus = request.get("attendanceStatus");
        String completionStatus = request.get("completionStatus");
        return ResponseEntity
                .ok(trainingService.updateParticipantStatus(participantId, attendanceStatus, completionStatus));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getTrainingStats() {
        return ResponseEntity.ok(trainingService.getTrainingAnalytics());
    }

    @GetMapping("/{id}/analytics")
    public ResponseEntity<Map<String, Object>> getTrainingAnalytics(@PathVariable Long id) {
        // For individual training analytics, we might need a specific method in
        // service.
        // For now, returning general analytics or an empty map if not specifically
        // implemented.
        return ResponseEntity.ok(trainingService.getTrainingAnalytics());
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<Training>> getEmployeeTrainings(@PathVariable String employeeId) {
        return ResponseEntity.ok(trainingService.getEmployeeTrainings(employeeId));
    }

    @GetMapping("/employee/{employeeId}/certifications")
    public ResponseEntity<List<TrainingParticipant>> getEmployeeCertifications(@PathVariable String employeeId) {
        return ResponseEntity.ok(trainingService.getEmployeeCertifications(employeeId));
    }
}
