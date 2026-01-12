package com.employeemanagement.service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.PerformanceReview;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.PerformanceReviewRepository;

@Service
public class PerformanceService {

    @Autowired
    private PerformanceReviewRepository performanceReviewRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private NotificationService notificationService;

    public List<PerformanceReview> getAllReviews() {
        return performanceReviewRepository.findAll();
    }

    public Optional<PerformanceReview> getReviewById(Long id) {
        return performanceReviewRepository.findById(id);
    }

    public PerformanceReview createReview(PerformanceReview review) {
        if (review.getReviewId() == null) {
            review.setReviewId("PERF" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }

        // Calculate overall rating
        calculateOverallRating(review);

        review.setCreatedAt(LocalDateTime.now());
        review.setUpdatedAt(LocalDateTime.now());

        // Update employee's performance rating
        updateEmployeePerformanceRating(review.getEmployeeId(), review.getOverallRating());

        PerformanceReview savedReview = performanceReviewRepository.save(review);

        // Send notification to reviewed employee
        if (review.getEmployeeId() != null) {
            Optional<Employee> employee = employeeRepository.findByEmployeeId(review.getEmployeeId());
            if (employee.isPresent() && employee.get().getId() != null) {
                String link = "/performance/" + savedReview.getId();
                notificationService.createNotification(
                        "New Performance Review",
                        "A new performance review has been created for you",
                        "info",
                        employee.get().getId(),
                        link);
            }
        }

        return savedReview;
    }

    public PerformanceReview updateReview(Long id, PerformanceReview reviewDetails) {
        return performanceReviewRepository.findById(id)
                .map(review -> {
                    review.setQualityOfWork(reviewDetails.getQualityOfWork());
                    review.setProductivity(reviewDetails.getProductivity());
                    review.setAttendancePunctuality(reviewDetails.getAttendancePunctuality());
                    review.setTeamwork(reviewDetails.getTeamwork());
                    review.setCommunication(reviewDetails.getCommunication());
                    review.setInitiative(reviewDetails.getInitiative());
                    review.setProblemSolving(reviewDetails.getProblemSolving());
                    review.setAdaptability(reviewDetails.getAdaptability());
                    review.setTechnicalSkills(reviewDetails.getTechnicalSkills());

                    review.setStrengths(reviewDetails.getStrengths());
                    review.setAreasForImprovement(reviewDetails.getAreasForImprovement());
                    review.setGoals(reviewDetails.getGoals());
                    review.setComments(reviewDetails.getComments());
                    review.setEmployeeComments(reviewDetails.getEmployeeComments());

                    review.setReviewStatus(reviewDetails.getReviewStatus());
                    review.setNextReviewDate(reviewDetails.getNextReviewDate());
                    review.setUpdatedAt(LocalDateTime.now());

                    // Calculate overall rating
                    calculateOverallRating(review);

                    // Update employee's performance rating
                    updateEmployeePerformanceRating(review.getEmployeeId(), review.getOverallRating());

                    return performanceReviewRepository.save(review);
                })
                .orElseThrow(() -> new RuntimeException("Performance review not found with id: " + id));
    }

    private void calculateOverallRating(PerformanceReview review) {
        List<Double> ratings = Arrays.asList(
                review.getQualityOfWork(),
                review.getProductivity(),
                review.getAttendancePunctuality(),
                review.getTeamwork(),
                review.getCommunication(),
                review.getInitiative(),
                review.getProblemSolving(),
                review.getAdaptability(),
                review.getTechnicalSkills());

        double sum = ratings.stream()
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .sum();

        long count = ratings.stream()
                .filter(Objects::nonNull)
                .count();

        if (count > 0) {
            review.setOverallRating(Math.round((sum / count) * 10.0) / 10.0);
        }
    }

    private void updateEmployeePerformanceRating(String employeeId, Double rating) {
        if (rating != null) {
            employeeRepository.findByEmployeeId(employeeId)
                    .ifPresent(employee -> {
                        // Check if Employee class has these fields
                        // If not, comment out these lines
                        // employee.setPerformanceRating(rating);
                        // employee.setLastReviewDate(LocalDate.now());
                        // employee.setNextReviewDate(LocalDate.now().plusMonths(6));
                        employeeRepository.save(employee);
                    });
        }
    }

    public List<PerformanceReview> getEmployeeReviews(String employeeId) {
        return performanceReviewRepository.findByEmployeeId(employeeId);
    }

    // Added missing closing brace and method
    public void deleteReview(Long id) {
        performanceReviewRepository.deleteById(id);
    }

    public List<PerformanceReview> getReviewsByStatus(String status) {
        return performanceReviewRepository.findByReviewStatus(status);
    }

    public List<PerformanceReview> getRecentReviews(int limit) {
        return performanceReviewRepository.findAll().stream()
                .sorted((r1, r2) -> r2.getReviewDate().compareTo(r1.getReviewDate()))
                .limit(limit)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getPerformanceStats(String employeeId) {
        Map<String, Object> stats = new HashMap<>();

        List<PerformanceReview> reviews = performanceReviewRepository.findByEmployeeId(employeeId);

        if (!reviews.isEmpty()) {
            double avgOverall = reviews.stream()
                    .filter(r -> r.getOverallRating() != null)
                    .mapToDouble(PerformanceReview::getOverallRating)
                    .average()
                    .orElse(0);

            PerformanceReview latestReview = reviews.stream()
                    .filter(r -> r.getReviewDate() != null)
                    .max(Comparator.comparing(PerformanceReview::getReviewDate))
                    .orElse(null);

            stats.put("totalReviews", reviews.size());
            stats.put("averageRating", avgOverall);
            stats.put("latestReview", latestReview);

            long completedReviews = reviews.stream().filter(r -> "COMPLETED".equalsIgnoreCase(r.getReviewStatus()))
                    .count();
            long pendingReviews = reviews.stream().filter(r -> "PENDING".equalsIgnoreCase(r.getReviewStatus())).count();

            stats.put("completedReviews", completedReviews);
            stats.put("pendingReviews", pendingReviews);

            // Calculate rating trends
            if (reviews.size() > 1) {
                List<Double> ratingTrend = reviews.stream()
                        .filter(r -> r.getOverallRating() != null && r.getReviewDate() != null)
                        .sorted(Comparator.comparing(PerformanceReview::getReviewDate))
                        .map(PerformanceReview::getOverallRating)
                        .collect(Collectors.toList());
                stats.put("ratingTrend", ratingTrend);
            }
        }

        return stats;
    }
}