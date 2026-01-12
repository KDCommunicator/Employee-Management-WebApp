package com.employeemanagement.service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.EngagementSurvey;
import com.employeemanagement.model.SurveyResponse;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.EngagementSurveyRepository;
import com.employeemanagement.repository.SurveyResponseRepository;

@Service
public class SurveyService {

    @Autowired
    private EngagementSurveyRepository surveyRepository;

    @Autowired
    private SurveyResponseRepository responseRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<EngagementSurvey> getAllSurveys() {
        return surveyRepository.findAll();
    }

    public Optional<EngagementSurvey> getSurveyById(Long id) {
        return surveyRepository.findById(id);
    }

    public EngagementSurvey createSurvey(EngagementSurvey survey) {
        if (survey.getSurveyId() == null) {
            survey.setSurveyId("SURV" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        survey.setCreatedAt(LocalDateTime.now());
        survey.setUpdatedAt(LocalDateTime.now());
        EngagementSurvey savedSurvey = surveyRepository.save(survey);

        if ("ACTIVE".equals(savedSurvey.getStatus())) {
            notifyEmployeesAboutSurvey(savedSurvey);
        }

        return savedSurvey;
    }

    private void notifyEmployeesAboutSurvey(EngagementSurvey survey) {
        try {
            List<Employee> allEmployees = employeeRepository.findAll();
            String link = "/surveys/" + survey.getId();
            int notificationCount = 0;

            for (Employee employee : allEmployees) {
                if (employee.getId() != null && "ACTIVE".equals(employee.getStatus())) {
                    notificationService.createNotification(
                            "New Survey Available",
                            "A new survey is available: " + survey.getTitle(),
                            "info",
                            employee.getId(),
                            link);
                    notificationCount++;
                }
            }
            System.out.println("Sent " + notificationCount + " survey notifications for: " + survey.getTitle());
        } catch (Exception e) {
            System.err.println("Failed to send survey notifications: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public EngagementSurvey updateSurvey(Long id, EngagementSurvey surveyDetails) {
        return surveyRepository.findById(id)
                .map(survey -> {
                    String oldStatus = survey.getStatus();
                    survey.setTitle(surveyDetails.getTitle());
                    survey.setDescription(surveyDetails.getDescription());
                    survey.setSurveyType(surveyDetails.getSurveyType());
                    survey.setFrequency(surveyDetails.getFrequency());
                    survey.setStartDate(surveyDetails.getStartDate());
                    survey.setEndDate(surveyDetails.getEndDate());
                    survey.setAnonymous(surveyDetails.getAnonymous());
                    survey.setQuestions(surveyDetails.getQuestions());
                    survey.setTargetDepartment(surveyDetails.getTargetDepartment());
                    survey.setStatus(surveyDetails.getStatus());
                    survey.setUpdatedAt(LocalDateTime.now());

                    EngagementSurvey updated = surveyRepository.save(survey);

                    // If changed to ACTIVE, notify
                    if (!"ACTIVE".equals(oldStatus) && "ACTIVE".equals(updated.getStatus())) {
                        notifyEmployeesAboutSurvey(updated);
                    }

                    return updated;
                })
                .orElseThrow(() -> new RuntimeException("Survey not found with id: " + id));
    }

    public void deleteSurvey(Long id) {
        surveyRepository.deleteById(id);
    }

    @Transactional
    public SurveyResponse submitResponse(SurveyResponse response) {
        // Check if response already exists for this survey and employee
        if (response.getSurveyId() != null && response.getEmployeeId() != null) {
            SurveyResponse existing = responseRepository.findBySurveyIdAndEmployeeId(response.getSurveyId(),
                    response.getEmployeeId());
            if (existing != null) {
                throw new IllegalStateException("You have already submitted a response for this survey.");
            }
        }

        response.setSubmittedAt(LocalDateTime.now());
        response.setLastModifiedAt(LocalDateTime.now());
        SurveyResponse savedResponse = responseRepository.save(response);

        // Update survey participation statistics
        updateSurveyStats(response.getSurveyId());

        return savedResponse;
    }

    public List<SurveyResponse> getSurveyResponses(Long surveyId) {
        return responseRepository.findBySurveyId(surveyId);
    }

    public List<SurveyResponse> getEmployeeResponses(String employeeId) {
        return responseRepository.findByEmployeeId(employeeId);
    }

    private void updateSurveyStats(Long surveyId) {
        surveyRepository.findById(surveyId).ifPresent(survey -> {
            Long responseCount = responseRepository.countResponsesBySurvey(surveyId);
            Double avgScore = responseRepository.calculateAverageScoreBySurvey(surveyId);

            // Assuming we have a way to know total eligible employees
            // For now, let's just use the count as participation rate if we had the total
            // survey.setParticipationRate(...);
            survey.setAverageScore(avgScore);
            surveyRepository.save(survey);
        });
    }

    public Map<String, Object> getSurveyAnalytics(Long surveyId) {
        Map<String, Object> analytics = new HashMap<>();

        Optional<EngagementSurvey> surveyOpt = surveyRepository.findById(surveyId);
        if (surveyOpt.isPresent()) {
            EngagementSurvey survey = surveyOpt.get();
            analytics.put("survey", survey);

            List<SurveyResponse> responses = responseRepository.findBySurveyId(surveyId);
            analytics.put("totalResponses", responses.size());

            if (!responses.isEmpty()) {
                analytics.put("averageScore", responses.stream()
                        .filter(r -> r.getOverallScore() != null)
                        .mapToDouble(SurveyResponse::getOverallScore)
                        .average()
                        .orElse(0));

                // Department distribution
                Map<String, Long> departmentDist = responses.stream()
                        .filter(r -> r.getDepartment() != null)
                        .collect(Collectors.groupingBy(SurveyResponse::getDepartment, Collectors.counting()));
                analytics.put("departmentDistribution", departmentDist);

                // Responses by date
                Map<String, Long> responsesByDate = responses.stream()
                        .collect(Collectors.groupingBy(r -> r.getSubmittedAt().toLocalDate().toString(),
                                Collectors.counting()));
                analytics.put("responsesByDate", responsesByDate);
            }
        }

        return analytics;
    }

    public Map<String, Object> getGeneralSurveyStats() {
        Map<String, Object> stats = new HashMap<>();
        List<EngagementSurvey> surveys = surveyRepository.findAll();

        stats.put("totalSurveys", surveys.size());
        stats.put("activeSurveys", surveys.stream().filter(s -> "ACTIVE".equals(s.getStatus())).count());
        stats.put("draftSurveys", surveys.stream().filter(s -> "DRAFT".equals(s.getStatus())).count());
        stats.put("closedSurveys", surveys.stream().filter(s -> "CLOSED".equals(s.getStatus())).count());

        return stats;
    }

    public EngagementSurvey publishSurvey(Long id) {
        return surveyRepository.findById(id)
                .map(survey -> {
                    survey.setStatus("ACTIVE");
                    survey.setUpdatedAt(LocalDateTime.now());
                    EngagementSurvey published = surveyRepository.save(survey);
                    notifyEmployeesAboutSurvey(published);
                    return published;
                })
                .orElseThrow(() -> new RuntimeException("Survey not found"));
    }

    public EngagementSurvey cloneSurvey(Long id, Map<String, Object> modifications) {
        return surveyRepository.findById(id)
                .map(existing -> {
                    EngagementSurvey clone = new EngagementSurvey();
                    clone.setTitle(modifications.getOrDefault("title", "Clone of " + existing.getTitle()).toString());
                    clone.setDescription(existing.getDescription());
                    clone.setSurveyType(existing.getSurveyType());
                    clone.setFrequency(existing.getFrequency());
                    clone.setQuestions(existing.getQuestions());
                    clone.setAnonymous(existing.getAnonymous());
                    clone.setTargetDepartment(existing.getTargetDepartment());
                    clone.setStatus("DRAFT");
                    return createSurvey(clone);
                })
                .orElseThrow(() -> new RuntimeException("Survey not found"));
    }

    public Optional<SurveyResponse> getEmployeeResponse(Long surveyId, String employeeId) {
        SurveyResponse response = responseRepository.findBySurveyIdAndEmployeeId(surveyId, employeeId);
        return Optional.ofNullable(response);
    }
}
