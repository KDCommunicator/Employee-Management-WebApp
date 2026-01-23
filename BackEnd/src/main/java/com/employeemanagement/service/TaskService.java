package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Activity;
import com.employeemanagement.model.Employee;
import com.employeemanagement.model.ProjectMember;
import com.employeemanagement.model.Task;
import com.employeemanagement.model.TaskComment;
import com.employeemanagement.repository.ActivityRepository;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.ProjectMemberRepository;
import com.employeemanagement.repository.TaskCommentRepository;
import com.employeemanagement.repository.TaskRepository;
import com.employeemanagement.security.model.User;
import com.employeemanagement.security.repository.UserRepository;

@Service
public class TaskService {

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private TaskCommentRepository commentRepository;

    @Autowired
    private ActivityRepository activityRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectMemberRepository projectMemberRepository;

    public List<Task> getTasks(String employeeId, String status, String priority) {
        if (employeeId != null && !employeeId.isEmpty()) {
            if (status != null && priority != null) {
                return taskRepository.findByEmployeeIdAndStatusAndPriority(employeeId, status, priority);
            } else if (status != null) {
                return taskRepository.findByEmployeeIdAndStatus(employeeId, status);
            } else if (priority != null) {
                return taskRepository.findByEmployeeIdAndPriority(employeeId, priority);
            } else {
                return taskRepository.findByEmployeeId(employeeId);
            }
        } else if (status != null && priority != null) {
            return taskRepository.findByStatusAndPriority(status, priority);
        } else if (status != null) {
            return taskRepository.findByStatus(status);
        } else if (priority != null) {
            return taskRepository.findByPriority(priority);
        } else {
            return taskRepository.findAll();
        }
    }

    public Optional<Task> getTaskById(Long id) {
        return taskRepository.findById(id);
    }

    public Task createTask(Task task) {
        if (task.getTaskId() == null) {
            task.setTaskId("TASK" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(LocalDateTime.now());
        Task savedTask = taskRepository.save(task);

        // Track activity
        activityRepository.save(new Activity("TASK", "CREATED",
                "New task created: " + savedTask.getTitle(),
                savedTask.getAssignedBy(), savedTask.getTaskId()));

        // Send notification to assigned employee
        if (savedTask.getEmployeeId() != null) {
            try {
                Optional<Employee> employee = employeeRepository.findByEmployeeId(savedTask.getEmployeeId());
                if (employee.isPresent() && employee.get().getId() != null) {
                    String link = "/tasks/" + savedTask.getId();
                    notificationService.createNotification(
                            "New Task Assigned",
                            "You have been assigned a new task: " + savedTask.getTitle(),
                            "info",
                            employee.get().getId(),
                            link);
                    System.out.println("Notification created for employee ID: " + employee.get().getId() + " for task: "
                            + savedTask.getTitle());
                } else {
                    System.out.println("Employee not found or has no ID for employeeId: " + savedTask.getEmployeeId());
                }
            } catch (Exception e) {
                System.err.println("Failed to create notification for task: " + e.getMessage());
                e.printStackTrace();
            }
        } else {
            System.out.println("No employeeId set for task: " + savedTask.getTitle());
        }

        return savedTask;
    }

    public Task updateTask(Long id, Task taskDetails) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setTitle(taskDetails.getTitle());
                    task.setDescription(taskDetails.getDescription());
                    task.setStatus(taskDetails.getStatus());
                    task.setPriority(taskDetails.getPriority());
                    task.setProgressPercentage(taskDetails.getProgressPercentage());
                    task.setDueDate(taskDetails.getDueDate());
                    task.setEstimatedHours(taskDetails.getEstimatedHours());
                    task.setActualHours(taskDetails.getActualHours());
                    task.setUpdatedAt(LocalDateTime.now());

                    if (task.getProgressPercentage() >= 100 && task.getCompletionDate() == null) {
                        task.setCompletionDate(LocalDate.now());
                        task.setStatus("COMPLETED");
                    }

                    Task updatedTask = taskRepository.save(task);

                    // Track activity
                    activityRepository.save(new Activity("TASK", "UPDATED",
                            "Task updated: " + updatedTask.getTitle(),
                            updatedTask.getEmployeeId(), updatedTask.getTaskId()));

                    // Send completion notifications
                    if ("COMPLETED".equals(updatedTask.getStatus())) {
                        sendTaskCompletionNotifications(updatedTask);
                    }

                    return updatedTask;
                })
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
    }

    public Task updateTaskStatus(Long id, String status, Integer progress) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setStatus(status);
                    if (progress != null) {
                        task.setProgressPercentage(progress);
                    }
                    task.setUpdatedAt(LocalDateTime.now());

                    if (progress != null && progress >= 100) {
                        task.setCompletionDate(LocalDate.now());
                        task.setStatus("COMPLETED");
                    }

                    return taskRepository.save(task);
                })
                .orElseThrow(() -> new RuntimeException("Task not found with id: " + id));
    }

    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }

    public List<Task> getTasksByEmployee(String employeeId) {
        return taskRepository.findByEmployeeId(employeeId);
    }

    public List<Task> getTasksByProject(String projectId) {
        return taskRepository.findByProjectId(projectId);
    }

    // Comment Methods
    public List<TaskComment> getComments(Long taskId) {
        return commentRepository.findByTaskIdOrderByCreatedAtDesc(taskId);
    }

    public TaskComment addComment(Long taskId, TaskComment comment) {
        comment.setTaskId(taskId);
        comment.setCreatedAt(LocalDateTime.now());
        TaskComment savedComment = commentRepository.save(comment);

        // Track activity
        activityRepository.save(new Activity("TASK", "COMMENT_ADDED",
                "New comment on task: " + taskId,
                comment.getEmployeeId(), String.valueOf(taskId)));

        // Send notification to admin
        try {
            Optional<Task> task = taskRepository.findById(taskId);
            if (task.isPresent()) {
                String taskLink = "/tasks/" + task.get().getId();
                String commenterName = comment.getEmployeeName() != null ? comment.getEmployeeName() : "An employee";

                List<User> admins = userRepository.findByRole("ADMIN");
                for (User admin : admins) {
                    Optional<Employee> adminEmployee = employeeRepository.findByEmployeeId(admin.getEmployeeId());
                    if (adminEmployee.isPresent() && adminEmployee.get().getId() != null) {
                        notificationService.createNotification(
                                "New Comment on Task",
                                commenterName + " commented on task: " + task.get().getTitle(),
                                "info",
                                adminEmployee.get().getId(),
                                taskLink);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Failed to send comment notification: " + e.getMessage());
        }

        return savedComment;
    }

    public Map<String, Object> getTaskDashboard(String employeeId) {
        Map<String, Object> dashboard = new HashMap<>();

        List<Task> tasks;
        if (employeeId != null && !employeeId.isEmpty()) {
            tasks = taskRepository.findByEmployeeId(employeeId);
        } else {
            tasks = taskRepository.findAll();
        }

        // Task statistics
        long totalTasks = tasks.size();
        long pendingTasks = tasks.stream()
                .filter(t -> "PENDING".equals(t.getStatus()))
                .count();
        long inProgressTasks = tasks.stream()
                .filter(t -> "IN_PROGRESS".equals(t.getStatus()))
                .count();
        long completedTasks = tasks.stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .count();
        long overdueTasks = tasks.stream()
                .filter(t -> t.getDueDate() != null &&
                        t.getDueDate().isBefore(LocalDate.now()) &&
                        !"COMPLETED".equals(t.getStatus()))
                .count();

        dashboard.put("totalTasks", totalTasks);
        dashboard.put("pendingTasks", pendingTasks);
        dashboard.put("inProgressTasks", inProgressTasks);
        dashboard.put("completedTasks", completedTasks);
        dashboard.put("overdueTasks", overdueTasks);
        dashboard.put("completionRate", totalTasks > 0 ? (completedTasks * 100.0 / totalTasks) : 0);

        // Priority distribution
        Map<String, Long> priorityDistribution = tasks.stream()
                .collect(Collectors.groupingBy(Task::getPriority, Collectors.counting()));
        dashboard.put("priorityDistribution", priorityDistribution);

        // Recent tasks
        List<Task> recentTasks = tasks.stream()
                .sorted((t1, t2) -> t2.getCreatedAt().compareTo(t1.getCreatedAt()))
                .limit(10)
                .collect(Collectors.toList());
        dashboard.put("recentTasks", recentTasks);

        // Upcoming deadlines (next 7 days)
        List<Task> upcomingDeadlines = tasks.stream()
                .filter(t -> t.getDueDate() != null &&
                        !t.getDueDate().isBefore(LocalDate.now()) &&
                        t.getDueDate().isBefore(LocalDate.now().plusDays(7)) &&
                        !"COMPLETED".equals(t.getStatus()))
                .sorted(Comparator.comparing(Task::getDueDate))
                .limit(10)
                .collect(Collectors.toList());
        dashboard.put("upcomingDeadlines", upcomingDeadlines);

        return dashboard;
    }

    private void sendTaskCompletionNotifications(Task task) {
        try {
            String taskLink = "/tasks/" + task.getId();
            Optional<Employee> taskEmployee = employeeRepository.findByEmployeeId(task.getEmployeeId());
            String employeeName = taskEmployee.map(e -> e.getFirstName() + " " + e.getLastName()).orElse("An employee");

            // Check if task has a project
            if (task.getProjectId() != null && !task.getProjectId().isEmpty()) {
                // Notify admin
                List<User> admins = userRepository.findByRole("ADMIN");
                for (User admin : admins) {
                    Optional<Employee> adminEmployee = employeeRepository.findByEmployeeId(admin.getEmployeeId());
                    if (adminEmployee.isPresent() && adminEmployee.get().getId() != null) {
                        notificationService.createNotification(
                                "Task Completed",
                                employeeName + " completed the task: " + task.getTitle(),
                                "success",
                                adminEmployee.get().getId(),
                                taskLink);
                    }
                }

                // Notify project team members
                try {
                    Long projectIdLong = Long.parseLong(task.getProjectId());
                    List<ProjectMember> projectMembers = projectMemberRepository.findByProjectId(projectIdLong);
                    for (ProjectMember member : projectMembers) {
                        Optional<Employee> memberEmployee = employeeRepository.findByEmployeeId(member.getEmployeeId());
                        if (memberEmployee.isPresent() && memberEmployee.get().getId() != null) {
                            // Don't notify the person who completed the task
                            if (!task.getEmployeeId().equals(member.getEmployeeId())) {
                                notificationService.createNotification(
                                        "Project Task Completed",
                                        employeeName + " completed the task: " + task.getTitle(),
                                        "success",
                                        memberEmployee.get().getId(),
                                        taskLink);
                            }
                        }
                    }
                } catch (NumberFormatException e) {
                    System.err.println("Invalid project ID format: " + task.getProjectId());
                }
                System.out.println(
                        "Sent task completion notifications to admin and project team for: " + task.getTitle());
            } else {
                // No project - only notify admin
                List<User> admins = userRepository.findByRole("ADMIN");
                for (User admin : admins) {
                    Optional<Employee> adminEmployee = employeeRepository.findByEmployeeId(admin.getEmployeeId());
                    if (adminEmployee.isPresent() && adminEmployee.get().getId() != null) {
                        notificationService.createNotification(
                                "Task Completed",
                                employeeName + " completed the task: " + task.getTitle(),
                                "success",
                                adminEmployee.get().getId(),
                                taskLink);
                    }
                }
                System.out.println("Sent task completion notification to admin for: " + task.getTitle());
            }
        } catch (Exception e) {
            System.err.println("Failed to send task completion notifications: " + e.getMessage());
            e.printStackTrace();
        }
    }
}