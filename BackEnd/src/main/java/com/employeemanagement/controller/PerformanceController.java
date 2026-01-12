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

import com.employeemanagement.model.PerformanceReview;
import com.employeemanagement.service.PerformanceService;

@RestController
@RequestMapping("/api/performance")
public class PerformanceController {
    private static final Logger logger = LoggerFactory.getLogger(PerformanceController.class);

    @Autowired
    private PerformanceService performanceService;

    // Root endpoint - returns all reviews
    @GetMapping
    public ResponseEntity<List<PerformanceReview>> getAllReviews() {
        logger.debug("GET /api/performance requested");
        return ResponseEntity.ok(performanceService.getAllReviews());
    }

    @GetMapping("/reviews")
    public ResponseEntity<List<PerformanceReview>> getAllReviewsAlias() {
        logger.debug("GET /api/performance/reviews requested");
        return ResponseEntity.ok(performanceService.getAllReviews());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PerformanceReview> getReviewById(@PathVariable Long id) {
        return performanceService.getReviewById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/reviews/{id}")
    public ResponseEntity<PerformanceReview> getReviewByIdAlias(@PathVariable Long id) {
        return performanceService.getReviewById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<PerformanceReview> createReview(@RequestBody PerformanceReview review) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(performanceService.createReview(review));
    }

    @PostMapping("/reviews")
    public ResponseEntity<PerformanceReview> createReviewAlias(@RequestBody PerformanceReview review) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(performanceService.createReview(review));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PerformanceReview> updateReview(@PathVariable Long id,
            @RequestBody PerformanceReview review) {
        try {
            return ResponseEntity.ok(performanceService.updateReview(id, review));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PutMapping("/reviews/{id}")
    public ResponseEntity<PerformanceReview> updateReviewAlias(@PathVariable Long id,
            @RequestBody PerformanceReview review) {
        try {
            return ResponseEntity.ok(performanceService.updateReview(id, review));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long id) {
        performanceService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/reviews/{id}")
    public ResponseEntity<Void> deleteReviewAlias(@PathVariable Long id) {
        performanceService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/employee/{employeeId}")
    public ResponseEntity<List<PerformanceReview>> getEmployeeReviews(@PathVariable String employeeId) {
        return ResponseEntity.ok(performanceService.getEmployeeReviews(employeeId));
    }

    @GetMapping("/stats/{employeeId}")
    public ResponseEntity<Map<String, Object>> getPerformanceStats(@PathVariable String employeeId) {
        return ResponseEntity.ok(performanceService.getPerformanceStats(employeeId));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<PerformanceReview>> getRecentReviews(@RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(performanceService.getRecentReviews(limit));
    }
}
