package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.OptionalDouble;
import java.util.TreeMap;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Activity;
import com.employeemanagement.model.Attendance;
import com.employeemanagement.model.Employee;
import com.employeemanagement.model.Payroll;
import com.employeemanagement.model.PerformanceReview;
import com.employeemanagement.model.SalaryStructure;
import com.employeemanagement.model.Task;
import com.employeemanagement.model.TimeTracking;
import com.employeemanagement.repository.ActivityRepository;
import com.employeemanagement.repository.AttendanceRepository;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.PayrollRepository;
import com.employeemanagement.repository.PerformanceReviewRepository;
import com.employeemanagement.repository.TaskRepository;
import com.employeemanagement.repository.TimeTrackingRepository;

@Service
public class AnalyticsService {

        @Autowired
        private EmployeeRepository employeeRepository;

        @Autowired
        private AttendanceRepository attendanceRepository;

        @Autowired
        private TaskRepository taskRepository;

        @Autowired
        private PayrollRepository payrollRepository;

        @Autowired
        private PerformanceReviewRepository performanceReviewRepository;

        @Autowired
        private TimeTrackingRepository timeTrackingRepository;

        @Autowired
        private ActivityRepository activityRepository;

        @Autowired
        private com.employeemanagement.repository.ProjectRepository projectRepository;

        @Autowired
        private com.employeemanagement.repository.TrainingParticipantRepository trainingParticipantRepository;

        @Autowired
        private com.employeemanagement.repository.SalaryStructureRepository salaryStructureRepository;

        @Autowired
        private LeaveService leaveService;

        // Strategic Insights for Managers
        public Map<String, Object> getStrategicInsights() {
                Map<String, Object> insights = new HashMap<>();

                List<Employee> employees = employeeRepository.findAll();
                List<com.employeemanagement.model.Project> projects = projectRepository.findAll();
                List<com.employeemanagement.model.TrainingParticipant> participants = trainingParticipantRepository
                                .findAll();

                // 1. Talent Density
                long highPerformers = employees.stream()
                                .filter(e -> e.getPerformanceRating() != null && e.getPerformanceRating() >= 4.0)
                                .count();
                double talentDensity = employees.isEmpty() ? 0 : (highPerformers * 100.0 / employees.size());
                insights.put("talentDensity", talentDensity);
                insights.put("highPerformerCount", highPerformers);

                // 2. Retention Health (Average Tenure in Days)
                double avgTenure = employees.stream()
                                .filter(e -> e.getHireDate() != null)
                                .mapToLong(e -> ChronoUnit.DAYS.between(e.getHireDate(), LocalDate.now()))
                                .average().orElse(0);
                insights.put("avgTenureDays", avgTenure);

                // Turnover Risk (Low performance + Late attendance)
                long turnoverRiskCount = employees.stream()
                                .filter(e -> "ACTIVE".equals(e.getStatus()))
                                .filter(e -> (e.getPerformanceRating() != null && e.getPerformanceRating() < 2.5))
                                .count();
                insights.put("turnoverRiskCount", turnoverRiskCount);

                // 3. Training ROI / Effectiveness
                // Correlation: Average performance of those who completed training vs those who
                // didn't
                List<String> trainedEmployeeIds = participants.stream()
                                .filter(p -> "COMPLETED".equals(p.getCompletionStatus()))
                                .map(com.employeemanagement.model.TrainingParticipant::getEmployeeId)
                                .distinct()
                                .collect(Collectors.toList());

                double avgRatingTrained = employees.stream()
                                .filter(e -> trainedEmployeeIds.contains(e.getEmployeeId()))
                                .filter(e -> e.getPerformanceRating() != null)
                                .mapToDouble(Employee::getPerformanceRating)
                                .average().orElse(0);

                double avgRatingUntrained = employees.stream()
                                .filter(e -> !trainedEmployeeIds.contains(e.getEmployeeId()))
                                .filter(e -> e.getPerformanceRating() != null)
                                .mapToDouble(Employee::getPerformanceRating)
                                .average().orElse(0);

                insights.put("avgRatingTrained", avgRatingTrained);
                insights.put("avgRatingUntrained", avgRatingUntrained);
                double impact = avgRatingTrained - avgRatingUntrained;
                insights.put("trainingImpact", impact);

                String correlationLabel = "Neutral";
                if (impact > 0.5)
                        correlationLabel = "Significantly Positive";
                else if (impact > 0.2)
                        correlationLabel = "Positive";
                insights.put("correlationLabel", correlationLabel);

                // 4. Project Financial Health (Budget vs Spent)
                double totalBudget = projects.stream()
                                .filter(p -> p.getBudget() != null)
                                .mapToDouble(com.employeemanagement.model.Project::getBudget)
                                .sum();
                double totalSpent = projects.stream()
                                .filter(p -> p.getSpent() != null)
                                .mapToDouble(com.employeemanagement.model.Project::getSpent)
                                .sum();

                insights.put("totalProjectBudget", totalBudget);
                insights.put("totalProjectSpent", totalSpent);
                insights.put("budgetUtilization", totalBudget > 0 ? (totalSpent * 100.0 / totalBudget) : 0);

                // Project Efficiency: Progress vs Spent
                double avgProgress = projects.stream()
                                .filter(p -> p.getProgress() != null)
                                .mapToDouble(com.employeemanagement.model.Project::getProgress)
                                .average().orElse(0);
                double efficiencyScore = totalSpent > 0 ? (avgProgress / (totalSpent / totalBudget * 100)) : 1.0;
                insights.put("projectEfficiency", efficiencyScore * 100);

                // 5. Workforce Optimization
                List<SalaryStructure> structures = salaryStructureRepository.findAll();
                double avgSalary = employees.stream()
                                .filter(e -> e.getSalaryStructureId() != null)
                                .mapToDouble(e -> {
                                        return structures.stream()
                                                        .filter(s -> s.getId().equals(e.getSalaryStructureId()))
                                                        .mapToDouble(s -> (s.getMinSalary() + s.getMaxSalary()) / 2)
                                                        .findFirst().orElse(0);
                                })
                                .average().orElse(0);
                insights.put("avgMarketSalary", avgSalary);

                // 6. Department Talent Mix
                Map<String, Map<String, Long>> deptTalentMix = employees.stream()
                                .filter(e -> e.getDepartment() != null)
                                .collect(Collectors.groupingBy(Employee::getDepartment,
                                                Collectors.groupingBy(e -> {
                                                        if (e.getPerformanceRating() == null)
                                                                return "UNRATED";
                                                        if (e.getPerformanceRating() >= 4.0)
                                                                return "HIGH";
                                                        if (e.getPerformanceRating() >= 3.0)
                                                                return "MID";
                                                        return "LOW";
                                                }, Collectors.counting())));
                insights.put("departmentTalentMix", deptTalentMix);

                return insights;
        }

        // Dashboard Statistics
        public Map<String, Object> getDashboardStats() {
                Map<String, Object> stats = new HashMap<>();

                // Employee Statistics
                List<Employee> employees = employeeRepository.findAll();
                long totalEmployees = employees.size();
                long activeEmployees = employees.stream()
                                .filter(e -> "ACTIVE".equals(e.getStatus()))
                                .count();

                stats.put("totalEmployees", totalEmployees);
                stats.put("activeEmployees", activeEmployees);
                stats.put("inactiveEmployees", totalEmployees - activeEmployees);

                // Employee by type - filter out null values to avoid NullPointerException
                Map<String, Long> employeeByType = employees.stream()
                                .filter(e -> e.getEmploymentType() != null)
                                .collect(Collectors.groupingBy(Employee::getEmploymentType, Collectors.counting()));
                stats.put("employeeByType", employeeByType);

                // Department Statistics - filter out null values to avoid NullPointerException
                Map<String, Long> departmentStats = employees.stream()
                                .filter(e -> e.getDepartment() != null)
                                .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()));
                stats.put("departmentStats", departmentStats);

                // Today's Attendance
                LocalDate today = LocalDate.now();
                long presentToday = attendanceRepository.countByDateAndStatus(today, "PRESENT");
                long absentToday = attendanceRepository.countByDateAndStatus(today, "ABSENT");
                long lateToday = attendanceRepository.countByDateAndStatus(today, "LATE");

                stats.put("presentToday", presentToday);
                stats.put("absentToday", absentToday);
                stats.put("lateToday", lateToday);
                stats.put("attendanceRateToday", totalEmployees > 0 ? (presentToday * 100.0 / totalEmployees) : 0);

                // Task Statistics
                List<Task> tasks = taskRepository.findAll();
                long totalTasks = tasks.size();
                long completedTasks = tasks.stream()
                                .filter(t -> "COMPLETED".equals(t.getStatus()))
                                .count();
                long overdueTasks = tasks.stream()
                                .filter(t -> t.getDueDate() != null &&
                                                t.getDueDate().isBefore(LocalDate.now()) &&
                                                !"COMPLETED".equals(t.getStatus()))
                                .count();
                long pendingTasks = totalTasks - completedTasks;

                stats.put("totalTasks", totalTasks);
                stats.put("completedTasks", completedTasks);
                stats.put("pendingTasks", pendingTasks);
                stats.put("overdueTasks", overdueTasks);
                stats.put("completionRate", totalTasks > 0 ? (completedTasks * 100.0 / totalTasks) : 0);

                // Upcoming Events
                List<Map<String, Object>> upcomingEvents = new ArrayList<>();

                // Birthdays in next 30 days
                List<Employee> upcomingBirthdays = employees.stream()
                                .filter(e -> e.getDateOfBirth() != null)
                                .filter(e -> {
                                        try {
                                                int currentYear = LocalDate.now().getYear();
                                                // Handle leap years (born on Feb 29)
                                                LocalDate birthDate = e.getDateOfBirth();
                                                LocalDate birthdayThisYear;
                                                if (birthDate.getMonthValue() == 2 && birthDate.getDayOfMonth() == 29
                                                                && !java.time.Year.of(currentYear).isLeap()) {
                                                        birthdayThisYear = LocalDate.of(currentYear, 2, 28); // Or March
                                                                                                             // 1st
                                                } else {
                                                        birthdayThisYear = birthDate.withYear(currentYear);
                                                }

                                                return !birthdayThisYear.isBefore(LocalDate.now()) &&
                                                                !birthdayThisYear.isAfter(LocalDate.now().plusDays(30));
                                        } catch (Exception ex) {
                                                return false; // Skip if date calculation fails
                                        }
                                })
                                .limit(5)
                                .collect(Collectors.toList());

                upcomingBirthdays.forEach(e -> {
                        Map<String, Object> event = new HashMap<>();
                        event.put("type", "BIRTHDAY");
                        // Safe name handling
                        String firstName = e.getFirstName() != null ? e.getFirstName() : "";
                        String lastName = e.getLastName() != null ? e.getLastName() : "";
                        event.put("title", (firstName + " " + lastName).trim() + "'s Birthday");

                        try {
                                int currentYear = LocalDate.now().getYear();
                                LocalDate birthDate = e.getDateOfBirth();
                                LocalDate birthdayThisYear;
                                if (birthDate.getMonthValue() == 2 && birthDate.getDayOfMonth() == 29
                                                && !java.time.Year.of(currentYear).isLeap()) {
                                        birthdayThisYear = LocalDate.of(currentYear, 2, 28);
                                } else {
                                        birthdayThisYear = birthDate.withYear(currentYear);
                                }
                                event.put("date", birthdayThisYear);
                        } catch (Exception ex) {
                                event.put("date", LocalDate.now()); // Fallback
                        }

                        event.put("employeeId", e.getEmployeeId());
                        upcomingEvents.add(event);
                });

                // Contract ending in next 30 days
                List<Employee> endingContracts = employees.stream()
                                .filter(e -> e.getContractEndDate() != null)
                                .filter(e -> !e.getContractEndDate().isBefore(LocalDate.now()) &&
                                                !e.getContractEndDate().isAfter(LocalDate.now().plusDays(30)))
                                .limit(5)
                                .collect(Collectors.toList());

                endingContracts.forEach(e -> {
                        Map<String, Object> event = new HashMap<>();
                        event.put("type", "CONTRACT_END");
                        String firstName = e.getFirstName() != null ? e.getFirstName() : "";
                        String lastName = e.getLastName() != null ? e.getLastName() : "";
                        event.put("title", (firstName + " " + lastName).trim() + "'s Contract Ends");
                        event.put("date", e.getContractEndDate());
                        event.put("employeeId", e.getEmployeeId());
                        upcomingEvents.add(event);
                });

                stats.put("upcomingEvents", upcomingEvents);

                // Performance Summary
                List<PerformanceReview> recentReviewsList = performanceReviewRepository
                                .findTop5ByOrderByReviewDateDesc();

                List<Map<String, Object>> recentReviews = recentReviewsList.stream()
                                .map(review -> {
                                        Map<String, Object> reviewData = new HashMap<>();
                                        Employee emp = employeeRepository.findByEmployeeId(review.getEmployeeId())
                                                        .orElse(null);
                                        reviewData.put("id", review.getId());
                                        reviewData.put("employeeId", review.getEmployeeId());

                                        String name = "Unknown";
                                        if (emp != null) {
                                                String fName = emp.getFirstName() != null ? emp.getFirstName() : "";
                                                String lName = emp.getLastName() != null ? emp.getLastName() : "";
                                                name = (fName + " " + lName).trim();
                                                if (name.isEmpty())
                                                        name = "Employee " + review.getEmployeeId();
                                        }

                                        reviewData.put("name", name);
                                        reviewData.put("rating", review.getOverallRating());
                                        reviewData.put("department",
                                                        emp != null && emp.getDepartment() != null ? emp.getDepartment()
                                                                        : "Unknown");
                                        reviewData.put("reviewDate", review.getReviewDate());
                                        reviewData.put("type", "PERFORMANCE_REVIEW");
                                        return reviewData;
                                })
                                .collect(Collectors.toList());

                stats.put("recentReviews", recentReviews);

                // Recent Activities
                List<Activity> recentActivitiesList = activityRepository.findTop10ByOrderByCreatedAtDesc();
                List<Map<String, Object>> recentActivities = recentActivitiesList.stream()
                                .map(activity -> {
                                        Map<String, Object> activityData = new HashMap<>();
                                        activityData.put("id", activity.getId());
                                        activityData.put("type", activity.getType());
                                        activityData.put("action", activity.getAction());
                                        activityData.put("message", activity.getMessage());
                                        activityData.put("employeeId", activity.getEmployeeId());
                                        activityData.put("createdAt", activity.getCreatedAt());
                                        return activityData;
                                })
                                .collect(Collectors.toList());

                stats.put("recentActivities", recentActivities);

                return stats;
        }

        // Attendance Analytics
        public Map<String, Object> getAttendanceAnalytics(String period) {
                Map<String, Object> analytics = new HashMap<>();
                LocalDate endDate = LocalDate.now();
                LocalDate startDate;

                switch (period.toUpperCase()) {
                        case "WEEKLY":
                                startDate = endDate.minusDays(7);
                                break;
                        case "MONTHLY":
                                startDate = endDate.minusDays(30);
                                break;
                        case "YEARLY":
                                startDate = endDate.minusDays(365);
                                break;
                        default:
                                startDate = endDate.minusDays(30);
                }

                // Get attendance data for period
                List<Attendance> attendanceList = attendanceRepository
                                .findByDateBetween(startDate, endDate);

                // Daily attendance trend
                Map<LocalDate, Map<String, Long>> dailyTrend = new TreeMap<>();
                for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
                        LocalDate finalDate = date;
                        Map<String, Long> dayStats = new HashMap<>();
                        dayStats.put("PRESENT", attendanceList.stream()
                                        .filter(a -> a.getDate().equals(finalDate) && "PRESENT".equals(a.getStatus()))
                                        .count());
                        dayStats.put("ABSENT", attendanceList.stream()
                                        .filter(a -> a.getDate().equals(finalDate) && "ABSENT".equals(a.getStatus()))
                                        .count());
                        dayStats.put("LATE", attendanceList.stream()
                                        .filter(a -> a.getDate().equals(finalDate) && "LATE".equals(a.getStatus()))
                                        .count());
                        dailyTrend.put(date, dayStats);
                }

                analytics.put("dailyTrend", dailyTrend);

                // Department-wise attendance
                List<Employee> employees = employeeRepository.findAll();
                Map<String, Map<String, Long>> departmentAttendance = new HashMap<>();

                employees.forEach(employee -> {
                        String dept = employee.getDepartment();
                        if (dept != null) { // Check for null department
                                if (!departmentAttendance.containsKey(dept)) {
                                        departmentAttendance.put(dept, new HashMap<>());
                                }

                                Map<String, Long> deptStats = departmentAttendance.get(dept);
                                long presentDays = attendanceList.stream()
                                                .filter(a -> a.getEmployeeId() != null && // Check null empId
                                                                a.getEmployeeId().equals(employee.getEmployeeId()) &&
                                                                "PRESENT".equals(a.getStatus()))
                                                .count();
                                long totalDays = attendanceList.stream()
                                                .filter(a -> a.getEmployeeId() != null && // Check null empId
                                                                a.getEmployeeId().equals(employee.getEmployeeId()))
                                                .count();

                                deptStats.put("present", deptStats.getOrDefault("present", 0L) + presentDays);
                                deptStats.put("total", deptStats.getOrDefault("total", 0L) + totalDays);
                        }
                });

                // Calculate percentages
                Map<String, Double> departmentAttendanceRate = new HashMap<>();
                departmentAttendance.forEach((dept, stats) -> {
                        double rate = stats.get("total") > 0 ? (stats.get("present") * 100.0 / stats.get("total")) : 0;
                        departmentAttendanceRate.put(dept, rate);
                });

                analytics.put("departmentAttendanceRate", departmentAttendanceRate);

                // Top performers (attendance)
                Map<String, Long> employeeAttendanceCount = attendanceList.stream()
                                .filter(a -> "PRESENT".equals(a.getStatus()) && a.getEmployeeId() != null)
                                .collect(Collectors.groupingBy(Attendance::getEmployeeId, Collectors.counting()));

                List<Map<String, Object>> topPerformers = employeeAttendanceCount.entrySet().stream()
                                .sorted((e1, e2) -> e2.getValue().compareTo(e1.getValue()))
                                .limit(10)
                                .map(entry -> {
                                        Map<String, Object> performer = new HashMap<>();
                                        Employee emp = employeeRepository.findByEmployeeId(entry.getKey())
                                                        .orElse(null);
                                        performer.put("employeeId", entry.getKey());
                                        if (emp != null) {
                                                String fName = emp.getFirstName() != null ? emp.getFirstName() : "";
                                                String lName = emp.getLastName() != null ? emp.getLastName() : "";
                                                performer.put("name", (fName + " " + lName).trim());
                                                performer.put("department",
                                                                emp.getDepartment() != null ? emp.getDepartment()
                                                                                : "Unknown");
                                        } else {
                                                performer.put("name", "Unknown");
                                                performer.put("department", "Unknown");
                                        }
                                        performer.put("presentDays", entry.getValue());
                                        return performer;
                                })
                                .collect(Collectors.toList());

                analytics.put("topPerformers", topPerformers);

                // Attendance summary
                long totalPresent = attendanceList.stream()
                                .filter(a -> "PRESENT".equals(a.getStatus()))
                                .count();
                long totalAbsent = attendanceList.stream()
                                .filter(a -> "ABSENT".equals(a.getStatus()))
                                .count();
                long totalLate = attendanceList.stream()
                                .filter(a -> "LATE".equals(a.getStatus()))
                                .count();

                analytics.put("totalPresent", totalPresent);
                analytics.put("totalAbsent", totalAbsent);
                analytics.put("totalLate", totalLate);
                analytics.put("attendanceRate",
                                attendanceList.size() > 0 ? (totalPresent * 100.0 / attendanceList.size()) : 0);

                return analytics;
        }

        // Employee Performance Analytics
        public Map<String, Object> getPerformanceAnalytics() {
                Map<String, Object> analytics = new HashMap<>();

                List<PerformanceReview> reviews = performanceReviewRepository.findAll();

                // Overall performance distribution
                Map<String, Long> performanceDistribution = new HashMap<>();
                performanceDistribution.put("EXCELLENT", reviews.stream()
                                .filter(r -> r.getOverallRating() != null && r.getOverallRating() >= 4.5)
                                .count());
                performanceDistribution.put("GOOD", reviews.stream()
                                .filter(r -> r.getOverallRating() != null &&
                                                r.getOverallRating() >= 3.5 && r.getOverallRating() < 4.5)
                                .count());
                performanceDistribution.put("AVERAGE", reviews.stream()
                                .filter(r -> r.getOverallRating() != null &&
                                                r.getOverallRating() >= 2.5 && r.getOverallRating() < 3.5)
                                .count());
                performanceDistribution.put("NEEDS_IMPROVEMENT", reviews.stream()
                                .filter(r -> r.getOverallRating() != null && r.getOverallRating() < 2.5)
                                .count());

                analytics.put("performanceDistribution", performanceDistribution);

                // Department-wise performance
                Map<String, List<Double>> deptRatings = new HashMap<>();
                reviews.forEach(review -> {
                        Employee emp = employeeRepository.findByEmployeeId(review.getEmployeeId()).orElse(null);
                        if (emp != null && emp.getDepartment() != null && review.getOverallRating() != null) {
                                deptRatings.computeIfAbsent(emp.getDepartment(), k -> new ArrayList<>())
                                                .add(review.getOverallRating());
                        }
                });

                Map<String, Double> deptAverageRating = new HashMap<>();
                deptRatings.forEach((dept, ratings) -> {
                        double avg = ratings.stream().mapToDouble(Double::doubleValue).average().orElse(0);
                        deptAverageRating.put(dept, avg);
                });

                analytics.put("departmentPerformance", deptAverageRating);

                // Top performers (performance)
                List<Map<String, Object>> topPerformersList = reviews.stream()
                                .filter(r -> r.getOverallRating() != null)
                                .sorted((r1, r2) -> Double.compare(r2.getOverallRating(), r1.getOverallRating()))
                                .limit(10)
                                .map(review -> {
                                        Map<String, Object> performer = new HashMap<>();
                                        Employee emp = employeeRepository.findByEmployeeId(review.getEmployeeId())
                                                        .orElse(null);
                                        performer.put("employeeId", review.getEmployeeId());
                                        if (emp != null) {
                                                String fName = emp.getFirstName() != null ? emp.getFirstName() : "";
                                                String lName = emp.getLastName() != null ? emp.getLastName() : "";
                                                performer.put("name", (fName + " " + lName).trim());
                                                performer.put("department",
                                                                emp.getDepartment() != null ? emp.getDepartment()
                                                                                : "Unknown");
                                        } else {
                                                performer.put("name", "Unknown");
                                                performer.put("department", "Unknown");
                                        }
                                        performer.put("rating", review.getOverallRating());
                                        performer.put("reviewDate", review.getReviewDate());
                                        return performer;
                                })
                                .collect(Collectors.toList());

                analytics.put("topPerformers", topPerformersList);

                // Skill gap analysis
                Map<String, Double> skillAverages = new HashMap<>();
                if (!reviews.isEmpty()) {
                        skillAverages.put("qualityOfWork", reviews.stream()
                                        .filter(r -> r.getQualityOfWork() != null)
                                        .mapToDouble(PerformanceReview::getQualityOfWork)
                                        .average().orElse(0));
                        skillAverages.put("productivity", reviews.stream()
                                        .filter(r -> r.getProductivity() != null)
                                        .mapToDouble(PerformanceReview::getProductivity)
                                        .average().orElse(0));
                        skillAverages.put("teamwork", reviews.stream()
                                        .filter(r -> r.getTeamwork() != null)
                                        .mapToDouble(PerformanceReview::getTeamwork)
                                        .average().orElse(0));
                        skillAverages.put("communication", reviews.stream()
                                        .filter(r -> r.getCommunication() != null)
                                        .mapToDouble(PerformanceReview::getCommunication)
                                        .average().orElse(0));
                }

                analytics.put("skillAverages", skillAverages);

                return analytics;
        }

        // Task Analytics
        public Map<String, Object> getTaskAnalytics(String employeeId, String period) {
                Map<String, Object> analytics = new HashMap<>();

                LocalDate endDate = LocalDate.now();
                LocalDate startDate;

                switch (period.toUpperCase()) {
                        case "WEEKLY":
                                startDate = endDate.minusDays(7);
                                break;
                        case "MONTHLY":
                                startDate = endDate.minusDays(30);
                                break;
                        case "YEARLY":
                                startDate = endDate.minusDays(365);
                                break;
                        default:
                                startDate = endDate.minusDays(30);
                }

                List<Task> tasks;
                if (employeeId != null && !employeeId.isEmpty()) {
                        tasks = taskRepository.findByEmployeeIdAndCreatedAtBetween(
                                        employeeId, startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
                } else {
                        tasks = taskRepository.findByCreatedAtBetween(
                                        startDate.atStartOfDay(), endDate.atTime(23, 59, 59));
                }

                // Task status distribution
                Map<String, Long> statusDistribution = tasks.stream()
                                .filter(t -> t.getStatus() != null)
                                .collect(Collectors.groupingBy(Task::getStatus, Collectors.counting()));
                analytics.put("statusDistribution", statusDistribution);

                // Priority distribution
                Map<String, Long> priorityDistribution = tasks.stream()
                                .filter(t -> t.getPriority() != null)
                                .collect(Collectors.groupingBy(Task::getPriority, Collectors.counting()));
                analytics.put("priorityDistribution", priorityDistribution);

                // Completion rate
                long totalTasks = tasks.size();
                long completedTasks = tasks.stream()
                                .filter(t -> "COMPLETED".equals(t.getStatus()))
                                .count();
                double completionRate = totalTasks > 0 ? (completedTasks * 100.0 / totalTasks) : 0;

                analytics.put("totalTasks", totalTasks);
                analytics.put("completedTasks", completedTasks);
                analytics.put("completionRate", completionRate);

                // Overdue tasks
                long overdueTasks = tasks.stream()
                                .filter(t -> t.getDueDate() != null &&
                                                t.getDueDate().isBefore(LocalDate.now()) &&
                                                !"COMPLETED".equals(t.getStatus()))
                                .count();
                analytics.put("overdueTasks", overdueTasks);

                // Average completion time
                OptionalDouble avgCompletionTime = tasks.stream()
                                .filter(t -> t.getCompletionDate() != null && t.getStartDate() != null)
                                .mapToLong(t -> ChronoUnit.DAYS.between(t.getStartDate(), t.getCompletionDate()))
                                .average();

                analytics.put("avgCompletionDays", avgCompletionTime.orElse(0));

                // Employee productivity (if employee specific)
                if (employeeId != null && !employeeId.isEmpty()) {
                        Map<String, Object> productivity = new HashMap<>();

                        // Tasks completed per week
                        Map<String, Long> weeklyCompletion = new HashMap<>();
                        tasks.stream()
                                        .filter(t -> "COMPLETED".equals(t.getStatus()) && t.getCompletionDate() != null)
                                        .forEach(t -> {
                                                String week = t.getCompletionDate().getYear() + "-W" +
                                                                String.format("%02d",
                                                                                (t.getCompletionDate().getDayOfYear()
                                                                                                - 1) / 7 + 1);
                                                weeklyCompletion.put(week, weeklyCompletion.getOrDefault(week, 0L) + 1);
                                        });

                        productivity.put("weeklyCompletion", weeklyCompletion);

                        // Time spent on tasks
                        Double totalHours = tasks.stream()
                                        .filter(t -> t.getActualHours() != null)
                                        .mapToDouble(Task::getActualHours)
                                        .sum();
                        productivity.put("totalHoursSpent", totalHours);

                        analytics.put("productivity", productivity);
                }

                return analytics;
        }

        // Payroll Analytics
        public Map<String, Object> getPayrollAnalytics(YearMonth yearMonth) {
                Map<String, Object> analytics = new HashMap<>();

                List<Payroll> payrolls;
                if (yearMonth != null) {
                        payrolls = payrollRepository.findByPayMonth(yearMonth);
                } else {
                        payrolls = payrollRepository.findTop12ByOrderByPayMonthDesc();
                }

                // Monthly payroll trend
                Map<String, Double> monthlyPayroll = new TreeMap<>();
                payrolls.forEach(p -> {
                        if (p.getPayMonth() != null) {
                                String month = p.getPayMonth().toString();
                                monthlyPayroll.put(month, p.getNetSalary());
                        }
                });

                analytics.put("monthlyPayroll", monthlyPayroll);

                // Department-wise payroll
                Map<String, Double> deptPayroll = new HashMap<>();
                payrolls.forEach(p -> {
                        if (p.getEmployeeId() != null) {
                                Employee emp = employeeRepository.findByEmployeeId(p.getEmployeeId()).orElse(null);
                                if (emp != null && emp.getDepartment() != null) {
                                        String dept = emp.getDepartment();
                                        deptPayroll.put(dept, deptPayroll.getOrDefault(dept, 0.0) + p.getNetSalary());
                                }
                        }
                });

                analytics.put("departmentPayroll", deptPayroll);

                // Payroll summary
                double totalNetSalary = payrolls.stream()
                                .mapToDouble(Payroll::getNetSalary)
                                .sum();
                double totalGrossSalary = payrolls.stream()
                                .mapToDouble(Payroll::getGrossSalary)
                                .sum();
                double totalDeductions = payrolls.stream()
                                .mapToDouble(Payroll::getTotalDeductions)
                                .sum();

                analytics.put("totalNetSalary", totalNetSalary);
                analytics.put("totalGrossSalary", totalGrossSalary);
                analytics.put("totalDeductions", totalDeductions);
                analytics.put("avgSalary", payrolls.size() > 0 ? totalNetSalary / payrolls.size() : 0);

                return analytics;
        }

        // Time Tracking Analytics
        public Map<String, Object> getTimeTrackingAnalytics(String period) {
                Map<String, Object> analytics = new HashMap<>();

                LocalDate endDate = LocalDate.now();
                LocalDate startDate = switch (period.toUpperCase()) {
                        case "WEEKLY" -> endDate.minusDays(7);
                        case "MONTHLY" -> endDate.minusDays(30);
                        case "YEARLY" -> endDate.minusDays(365);
                        default -> endDate.minusDays(30);
                };

                List<TimeTracking> timeEntries = timeTrackingRepository
                                .findByDateBetween(startDate, endDate);

                // Daily time tracking
                Map<LocalDate, Double> dailyHours = new TreeMap<>();
                timeEntries.forEach(entry -> {
                        double hours = entry.getDurationMinutes() != null ? entry.getDurationMinutes() / 60.0 : 0;
                        dailyHours.put(entry.getDate(),
                                        dailyHours.getOrDefault(entry.getDate(), 0.0) + hours);
                });

                analytics.put("dailyHours", dailyHours);

                // Activity type distribution
                Map<String, Double> activityDistribution = new HashMap<>();
                timeEntries.forEach(entry -> {
                        double hours = entry.getDurationMinutes() != null ? entry.getDurationMinutes() / 60.0 : 0;
                        activityDistribution.put(entry.getActivityType(),
                                        activityDistribution.getOrDefault(entry.getActivityType(), 0.0) + hours);
                });

                analytics.put("activityDistribution", activityDistribution);

                // Billable vs Non-billable
                double billableHours = timeEntries.stream()
                                .filter(TimeTracking::getBillable)
                                .mapToDouble(t -> t.getDurationMinutes() != null ? t.getDurationMinutes() / 60.0 : 0)
                                .sum();
                double nonBillableHours = timeEntries.stream()
                                .filter(t -> !t.getBillable())
                                .mapToDouble(t -> t.getDurationMinutes() != null ? t.getDurationMinutes() / 60.0 : 0)
                                .sum();

                analytics.put("billableHours", billableHours);
                analytics.put("nonBillableHours", nonBillableHours);
                analytics.put("billablePercentage",
                                (billableHours + nonBillableHours) > 0
                                                ? (billableHours * 100.0 / (billableHours + nonBillableHours))
                                                : 0);

                // Top time-consuming projects
                Map<String, Double> projectHours = new HashMap<>();
                timeEntries.forEach(entry -> {
                        if (entry.getProjectId() != null) {
                                double hours = entry.getDurationMinutes() != null ? entry.getDurationMinutes() / 60.0
                                                : 0;
                                projectHours.put(entry.getProjectId(),
                                                projectHours.getOrDefault(entry.getProjectId(), 0.0) + hours);
                        }
                });

                analytics.put("projectHours", projectHours);

                return analytics;
        }

        // Generate Reports
        public Map<String, Object> generateReport(String reportType, Map<String, String> filters) {
                Map<String, Object> report = new HashMap<>();

                switch (reportType.toUpperCase()) {
                        case "ATTENDANCE_SUMMARY":
                                report = generateAttendanceSummaryReport(filters);
                                break;
                        case "PAYROLL_SUMMARY":
                                report = generatePayrollSummaryReport(filters);
                                break;
                        case "PERFORMANCE_SUMMARY":
                                report = generatePerformanceSummaryReport(filters);
                                break;
                        case "TASK_SUMMARY":
                                report = generateTaskSummaryReport(filters);
                                break;
                        case "EMPLOYEE_DEMOGRAPHICS":
                                report = generateEmployeeDemographicsReport(filters);
                                break;
                        default:
                                report.put("error", "Unknown report type");
                }

                report.put("generatedAt", LocalDateTime.now());
                report.put("reportType", reportType);
                report.put("filters", filters);

                return report;
        }

        private Map<String, Object> generateAttendanceSummaryReport(Map<String, String> filters) {
                Map<String, Object> report = new HashMap<>();

                LocalDate startDate = filters.containsKey("startDate") ? LocalDate.parse(filters.get("startDate"))
                                : LocalDate.now().minusDays(30);
                LocalDate endDate = filters.containsKey("endDate") ? LocalDate.parse(filters.get("endDate"))
                                : LocalDate.now();
                String department = filters.get("department");

                List<Attendance> attendanceList;
                if (department != null && !department.isEmpty()) {
                        // Get employees in department
                        List<String> employeeIds = employeeRepository.findByDepartment(department)
                                        .stream()
                                        .map(Employee::getEmployeeId)
                                        .collect(Collectors.toList());
                        attendanceList = attendanceRepository.findByEmployeeIdInAndDateBetween(
                                        employeeIds, startDate, endDate);
                } else {
                        attendanceList = attendanceRepository.findByDateBetween(startDate, endDate);
                }

                // Summary statistics
                long totalDays = attendanceList.size();
                long presentDays = attendanceList.stream()
                                .filter(a -> "PRESENT".equals(a.getStatus()))
                                .count();
                long absentDays = attendanceList.stream()
                                .filter(a -> "ABSENT".equals(a.getStatus()))
                                .count();
                long lateDays = attendanceList.stream()
                                .filter(a -> "LATE".equals(a.getStatus()))
                                .count();

                report.put("startDate", startDate);
                report.put("endDate", endDate);
                report.put("totalDays", totalDays);
                report.put("presentDays", presentDays);
                report.put("absentDays", absentDays);
                report.put("lateDays", lateDays);
                report.put("attendanceRate", totalDays > 0 ? (presentDays * 100.0 / totalDays) : 0);

                // Employee-wise breakdown
                Map<String, Map<String, Object>> employeeBreakdown = new HashMap<>();
                attendanceList.stream()
                                .collect(Collectors.groupingBy(Attendance::getEmployeeId))
                                .forEach((empId, empAttendance) -> {
                                        Map<String, Object> empStats = new HashMap<>();
                                        Employee emp = employeeRepository.findByEmployeeId(empId).orElse(null);

                                        empStats.put("name", emp != null ? emp.getFirstName() + " " + emp.getLastName()
                                                        : "Unknown");
                                        empStats.put("department", emp != null ? emp.getDepartment() : "Unknown");
                                        empStats.put("presentDays", empAttendance.stream()
                                                        .filter(a -> "PRESENT".equals(a.getStatus()))
                                                        .count());
                                        empStats.put("absentDays", empAttendance.stream()
                                                        .filter(a -> "ABSENT".equals(a.getStatus()))
                                                        .count());
                                        empStats.put("lateDays", empAttendance.stream()
                                                        .filter(a -> "LATE".equals(a.getStatus()))
                                                        .count());
                                        empStats.put("totalDays", empAttendance.size());

                                        employeeBreakdown.put(empId, empStats);
                                });

                report.put("employeeBreakdown", employeeBreakdown);

                return report;
        }

        private Map<String, Object> generatePayrollSummaryReport(Map<String, String> filters) {
                // Similar implementation for payroll reports
                return new HashMap<>();
        }

        private Map<String, Object> generatePerformanceSummaryReport(Map<String, String> filters) {
                // Similar implementation for performance reports
                return new HashMap<>();
        }

        private Map<String, Object> generateTaskSummaryReport(Map<String, String> filters) {
                // Similar implementation for task reports
                return new HashMap<>();
        }

        private Map<String, Object> generateEmployeeDemographicsReport(Map<String, String> filters) {
                Map<String, Object> report = new HashMap<>();

                List<Employee> employees = employeeRepository.findAll();

                // Age distribution
                Map<String, Long> ageDistribution = employees.stream()
                                .filter(e -> e.getDateOfBirth() != null)
                                .collect(Collectors.groupingBy(e -> {
                                        int age = LocalDate.now().getYear() - e.getDateOfBirth().getYear();
                                        if (age < 25)
                                                return "18-24";
                                        else if (age < 35)
                                                return "25-34";
                                        else if (age < 45)
                                                return "35-44";
                                        else if (age < 55)
                                                return "45-54";
                                        else
                                                return "55+";
                                }, Collectors.counting()));

                report.put("ageDistribution", ageDistribution);

                // Department distribution
                Map<String, Long> deptDistribution = employees.stream()
                                .collect(Collectors.groupingBy(Employee::getDepartment, Collectors.counting()));

                report.put("departmentDistribution", deptDistribution);

                // Employment type distribution
                Map<String, Long> employmentTypeDistribution = employees.stream()
                                .collect(Collectors.groupingBy(Employee::getEmploymentType, Collectors.counting()));

                report.put("employmentTypeDistribution", employmentTypeDistribution);

                // Gender distribution (if available)
                // Location distribution
                Map<String, Long> locationDistribution = employees.stream()
                                .collect(Collectors.groupingBy(Employee::getWorkLocation, Collectors.counting()));

                report.put("locationDistribution", locationDistribution);

                // Tenure distribution
                Map<String, Long> tenureDistribution = employees.stream()
                                .filter(e -> e.getHireDate() != null)
                                .collect(Collectors.groupingBy(e -> {
                                        long months = ChronoUnit.MONTHS.between(e.getHireDate(), LocalDate.now());
                                        if (months < 6)
                                                return "0-6 months";
                                        else if (months < 12)
                                                return "6-12 months";
                                        else if (months < 24)
                                                return "1-2 years";
                                        else if (months < 60)
                                                return "2-5 years";
                                        else
                                                return "5+ years";
                                }, Collectors.counting()));

                report.put("tenureDistribution", tenureDistribution);

                return report;
        }

        public Map<String, Object> getEmployeeDashboardStats(String employeeId) {
                Map<String, Object> stats = new HashMap<>();

                // Attendance Stats
                LocalDate today = LocalDate.now();
                List<Attendance> attendanceList = attendanceRepository.findByEmployeeId(employeeId);

                String todayStatus = attendanceList.stream()
                                .filter(a -> a.getDate().equals(today))
                                .map(Attendance::getStatus)
                                .findFirst()
                                .orElse("NOT_SET");

                long totalPresent = attendanceList.stream().filter(a -> "PRESENT".equals(a.getStatus())).count();
                long totalLate = attendanceList.stream().filter(a -> "LATE".equals(a.getStatus())).count();
                long totalAbsent = attendanceList.stream().filter(a -> "ABSENT".equals(a.getStatus())).count();

                stats.put("todayStatus", todayStatus);
                stats.put("totalPresent", totalPresent);
                stats.put("totalLate", totalLate);
                stats.put("totalAbsent", totalAbsent);
                stats.put("attendanceRate",
                                attendanceList.isEmpty() ? 0 : (totalPresent * 100.0 / attendanceList.size()));

                // Task Stats
                List<Task> employeeTasks = taskRepository.findByEmployeeId(employeeId);
                long totalTasks = employeeTasks.size();
                long completedTasks = employeeTasks.stream().filter(t -> "COMPLETED".equals(t.getStatus())).count();
                long pendingTasks = totalTasks - completedTasks;
                long overdueTasks = employeeTasks.stream()
                                .filter(t -> t.getDueDate() != null && t.getDueDate().isBefore(today)
                                                && !"COMPLETED".equals(t.getStatus()))
                                .count();

                stats.put("totalTasks", totalTasks);
                stats.put("completedTasks", completedTasks);
                stats.put("pendingTasks", pendingTasks);
                stats.put("overdueTasks", overdueTasks);
                stats.put("completionRate", totalTasks > 0 ? (completedTasks * 100.0 / totalTasks) : 0);

                // Leave Stats
                Map<String, Integer> leaveBalance = leaveService.getLeaveBalance(employeeId);
                stats.put("leaveBalance", leaveBalance);
                stats.put("totalLeaveBalance", leaveBalance.getOrDefault("annualLeaveBalance", 0) +
                                leaveBalance.getOrDefault("sickLeaveBalance", 0) +
                                leaveBalance.getOrDefault("casualLeaveBalance", 0));

                // Recent Activities
                List<Activity> recentActivitiesList = activityRepository
                                .findByEmployeeIdOrderByCreatedAtDesc(employeeId);
                List<Map<String, Object>> recentActivities = recentActivitiesList.stream()
                                .limit(10)
                                .map(activity -> {
                                        Map<String, Object> activityData = new HashMap<>();
                                        activityData.put("id", activity.getId());
                                        activityData.put("type", activity.getType());
                                        activityData.put("action", activity.getAction());
                                        activityData.put("message", activity.getMessage());
                                        activityData.put("createdAt", activity.getCreatedAt());
                                        return activityData;
                                })
                                .collect(Collectors.toList());

                stats.put("recentActivities", recentActivities);

                return stats;
        }
}