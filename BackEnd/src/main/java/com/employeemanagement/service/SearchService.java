package com.employeemanagement.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.EngagementSurveyRepository;
import com.employeemanagement.repository.ProjectRepository;
import com.employeemanagement.repository.TaskRepository;
import com.employeemanagement.repository.TrainingRepository;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class SearchService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private TrainingRepository trainingRepository;

    @Autowired
    private EngagementSurveyRepository surveyRepository;

    public Map<String, List<Map<String, Object>>> globalSearch(String keyword) {
        Map<String, List<Map<String, Object>>> results = new HashMap<>();
        String searchKey = keyword != null ? keyword.trim() : "";

        try {
            // 1. Search Employees
            List<Map<String, Object>> employeeResults = new ArrayList<>();
            employeeRepository.searchEmployees(searchKey).forEach(emp -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", emp.getId());
                map.put("employeeId", emp.getEmployeeId());
                map.put("title", (emp.getFirstName() != null ? emp.getFirstName() : "") + " " +
                        (emp.getLastName() != null ? emp.getLastName() : ""));
                map.put("subtitle", (emp.getDepartment() != null ? emp.getDepartment() : "General") + " • " +
                        (emp.getJobTitle() != null ? emp.getJobTitle() : "Staff"));
                map.put("type", "EMPLOYEE");
                map.put("route", "/employees/eid/" + emp.getEmployeeId());
                employeeResults.add(map);
            });
            results.put("employees", employeeResults);

            // 2. Search Tasks
            List<Map<String, Object>> taskResults = new ArrayList<>();
            taskRepository.searchByKeyword(searchKey).forEach(task -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", task.getId());
                map.put("title", task.getTitle() != null ? task.getTitle() : "Untitled Task");
                map.put("subtitle", "Task • " + (task.getStatus() != null ? task.getStatus() : "PENDING") +
                        " • Priority: " + (task.getPriority() != null ? task.getPriority() : "MEDIUM"));
                map.put("type", "TASK");
                map.put("route", "/tasks/" + task.getId());
                taskResults.add(map);
            });
            results.put("tasks", taskResults);

            // 3. Search Projects
            List<Map<String, Object>> projectResults = new ArrayList<>();
            projectRepository.searchByKeyword(searchKey).forEach(project -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", project.getId());
                map.put("title", project.getName() != null ? project.getName() : "Untitled Project");
                String progress = project.getProgress() != null ? String.format("%.0f", project.getProgress()) : "0";
                map.put("subtitle", "Project • " + (project.getStatus() != null ? project.getStatus() : "ACTIVE") +
                        " • " + progress + "% Complete");
                map.put("type", "PROJECT");
                map.put("route", "/tasks/projects/" + project.getId());
                projectResults.add(map);
            });
            results.put("projects", projectResults);

            // 4. Search Trainings
            List<Map<String, Object>> trainingResults = new ArrayList<>();
            trainingRepository.searchByKeyword(searchKey).forEach(training -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", training.getId());
                map.put("title", training.getTitle() != null ? training.getTitle() : "Untitled Training");
                map.put("subtitle",
                        "Training • " + (training.getTrainingType() != null ? training.getTrainingType() : "General") +
                                " • " + (training.getStatus() != null ? training.getStatus() : "UPCOMING"));
                map.put("type", "TRAINING");
                map.put("route", "/training/" + training.getId());
                trainingResults.add(map);
            });
            results.put("trainings", trainingResults);

            // 5. Search Surveys
            List<Map<String, Object>> surveyResults = new ArrayList<>();
            surveyRepository.searchByKeyword(searchKey).forEach(survey -> {
                Map<String, Object> map = new HashMap<>();
                map.put("id", survey.getId());
                map.put("title", survey.getTitle() != null ? survey.getTitle() : "Untitled Survey");
                map.put("subtitle",
                        "Survey • " + (survey.getSurveyType() != null ? survey.getSurveyType() : "General") +
                                " • " + (survey.getStatus() != null ? survey.getStatus() : "ACTIVE"));
                map.put("type", "SURVEY");
                map.put("route", "/surveys/" + survey.getId());
                surveyResults.add(map);
            });
            results.put("surveys", surveyResults);

        } catch (Exception e) {
            log.error("Error during global search: ", e);
            throw new RuntimeException("Search failed: " + e.getMessage());
        }

        return results;
    }
}
