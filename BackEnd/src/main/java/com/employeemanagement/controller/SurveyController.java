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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.model.EngagementSurvey;
import com.employeemanagement.model.SurveyResponse;
import com.employeemanagement.service.SurveyService;

@RestController
@RequestMapping("/api/surveys")
public class SurveyController {
    private static final Logger logger = LoggerFactory.getLogger(SurveyController.class);

    @Autowired
    private SurveyService surveyService;

    @GetMapping
    public ResponseEntity<List<EngagementSurvey>> getAllSurveys() {
        logger.debug("GET /api/surveys requested");
        return ResponseEntity.ok(surveyService.getAllSurveys());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EngagementSurvey> getSurveyById(@PathVariable Long id) {
        return surveyService.getSurveyById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<EngagementSurvey> createSurvey(@RequestBody EngagementSurvey survey) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(surveyService.createSurvey(survey));
    }

    @PutMapping("/{id}")
    public ResponseEntity<EngagementSurvey> updateSurvey(@PathVariable Long id, @RequestBody EngagementSurvey survey) {
        try {
            return ResponseEntity.ok(surveyService.updateSurvey(id, survey));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSurvey(@PathVariable Long id) {
        surveyService.deleteSurvey(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/responses")
    public ResponseEntity<List<SurveyResponse>> getSurveyResponses(@PathVariable Long id) {
        return ResponseEntity.ok(surveyService.getSurveyResponses(id));
    }

    @PostMapping("/{id}/respond")
    public ResponseEntity<SurveyResponse> submitResponse(@PathVariable Long id, @RequestBody SurveyResponse response) {
        response.setSurveyId(id);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(surveyService.submitResponse(response));
    }

    @GetMapping("/{id}/analytics")
    public ResponseEntity<Map<String, Object>> getSurveyAnalytics(@PathVariable Long id) {
        return ResponseEntity.ok(surveyService.getSurveyAnalytics(id));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getSurveyStats() {
        return ResponseEntity.ok(surveyService.getGeneralSurveyStats());
    }

    @PostMapping("/{id}/publish")
    public ResponseEntity<EngagementSurvey> publishSurvey(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(surveyService.publishSurvey(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/clone")
    public ResponseEntity<EngagementSurvey> cloneSurvey(@PathVariable Long id,
            @RequestBody Map<String, Object> modifications) {
        try {
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(surveyService.cloneSurvey(id, modifications));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/{id}/my-response")
    public ResponseEntity<SurveyResponse> getMyResponse(@PathVariable Long id, @RequestParam String employeeId) {
        return surveyService.getEmployeeResponse(id, employeeId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
