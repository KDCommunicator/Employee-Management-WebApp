package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Employee;
import com.employeemanagement.repository.ActivityRepository;
import com.employeemanagement.repository.AttendanceRepository;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.EngagementSurveyRepository;
import com.employeemanagement.repository.LeaveRepository;
import com.employeemanagement.repository.PayrollRepository;
import com.employeemanagement.repository.PerformanceReviewRepository;
import com.employeemanagement.repository.ProjectMemberRepository;
import com.employeemanagement.repository.TaskCommentRepository;
import com.employeemanagement.repository.TaskRepository;
import com.employeemanagement.repository.TimeTrackingRepository;
import com.employeemanagement.repository.TrainingParticipantRepository;
import com.employeemanagement.repository.TrainingRepository;
import com.employeemanagement.security.repository.UserRepository;

@Service
@lombok.extern.slf4j.Slf4j
public class EmployeeService {

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private TrainingParticipantRepository trainingParticipantRepository;

    @Autowired
    private com.employeemanagement.repository.DepartmentRepository departmentRepository;

    @Autowired
    private com.employeemanagement.repository.ProjectRepository projectRepository;

    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Autowired
    private PayrollRepository payrollRepository;

    @Autowired
    private PerformanceReviewRepository performanceReviewRepository;

    @Autowired
    private com.employeemanagement.repository.SurveyResponseRepository surveyResponseRepository;

    @Autowired
    private com.employeemanagement.repository.NotificationRepository notificationRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LeaveRepository leaveRepository;

    @Autowired
    private ProjectMemberRepository projectMemberRepository;

    @Autowired
    private TimeTrackingRepository timeTrackingRepository;

    @Autowired
    private ActivityRepository activityRepository;

    @Autowired
    private TaskCommentRepository taskCommentRepository;

    @Autowired
    private TrainingRepository trainingRepository;

    @Autowired
    private EngagementSurveyRepository engagementSurveyRepository;

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    // Get by employee ID (String)
    public Optional<Employee> getEmployeeByEmployeeId(String employeeId) {
        return employeeRepository.findByEmployeeId(employeeId);
    }

    // Get by database ID (Long) - FIXED
    public Optional<Employee> getEmployee(@NonNull Long id) {
        return employeeRepository.findById(id);
    }

    @org.springframework.transaction.annotation.Transactional
    public Employee createEmployee(Employee employee) {
        // Generate employee ID if not provided
        if (employee.getEmployeeId() == null || employee.getEmployeeId().isEmpty()) {
            String employeeId;
            do {
                int randomNum = 1000 + new java.util.Random().nextInt(9000); // 1000 to 9999
                employeeId = "EMP" + randomNum;
            } while (employeeRepository.findByEmployeeId(employeeId).isPresent());

            employee.setEmployeeId(employeeId);
        }

        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());

        if (employee.getStatus() == null) {
            employee.setStatus("ACTIVE");
        }

        Employee savedEmployee = employeeRepository.save(employee);

        // Create User account if password is provided
        if (employee.getPassword() != null && !employee.getPassword().isEmpty()) {
            log.info("Creating user account for: {}", employee.getEmail());
            // Check if user already exists
            if (!userRepository.existsByEmail(employee.getEmail())) {
                com.employeemanagement.security.model.User user = new com.employeemanagement.security.model.User();
                user.setEmail(employee.getEmail());
                user.setPassword(passwordEncoder.encode(employee.getPassword()));
                user.setFirstName(employee.getFirstName());
                user.setLastName(employee.getLastName());
                user.setEmployeeId(savedEmployee.getEmployeeId());
                user.setRole("EMPLOYEE");
                user.setDepartment(employee.getDepartment());
                user.setIsActive(true);

                userRepository.save(user);
                log.info("User account created successfully.");
            }
        }

        return savedEmployee;
    }

    // Update by database ID (Long)
    @org.springframework.transaction.annotation.Transactional
    public Employee updateEmployee(Long id, Employee employeeDetails) {
        return employeeRepository.findById(id)
                .map(employee -> {
                    String oldFirstName = employee.getFirstName();
                    String oldLastName = employee.getLastName();

                    updateEmployeeFields(employee, employeeDetails);
                    Employee updated = employeeRepository.save(employee);

                    // Sync name if changed
                    if ((employeeDetails.getFirstName() != null && !employeeDetails.getFirstName().equals(oldFirstName))
                            ||
                            (employeeDetails.getLastName() != null
                                    && !employeeDetails.getLastName().equals(oldLastName))) {
                        syncEmployeeName(updated);
                    }

                    return updated;
                })
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + id));
    }

    // Update by employee ID (String)
    @org.springframework.transaction.annotation.Transactional
    public Employee updateEmployeeByEmployeeId(String employeeId, Employee employeeDetails) {
        return employeeRepository.findByEmployeeId(employeeId)
                .map(employee -> {
                    String oldFirstName = employee.getFirstName();
                    String oldLastName = employee.getLastName();

                    updateEmployeeFields(employee, employeeDetails);
                    Employee updated = employeeRepository.save(employee);

                    // Sync name if changed
                    if ((employeeDetails.getFirstName() != null && !employeeDetails.getFirstName().equals(oldFirstName))
                            ||
                            (employeeDetails.getLastName() != null
                                    && !employeeDetails.getLastName().equals(oldLastName))) {
                        syncEmployeeName(updated);
                    }

                    return updated;
                })
                .orElseThrow(() -> new RuntimeException("Employee not found with employeeId: " + employeeId));
    }

    // Synchronize employee name across all related entities to maintain data
    // consistency
    private void syncEmployeeName(Employee employee) {
        String fullName = employee.getFirstName() + " " + employee.getLastName();
        String employeeId = employee.getEmployeeId();

        log.info("Synchronizing name for employee {}: {}", employeeId, fullName);

        // 1. Update User account
        userRepository.updateNameByEmployeeId(employeeId, employee.getFirstName(), employee.getLastName());

        // 2. Update subordinates' reporting manager name
        employeeRepository.updateReportingManagerName(employeeId, fullName);

        // 3. Update task comments
        taskCommentRepository.updateEmployeeName(employeeId, fullName);

        // 4. Update project members
        projectMemberRepository.updateEmployeeName(employeeId, fullName);

        // 5. Update performance reviews (where reviewer)
        performanceReviewRepository.updateReviewerName(employeeId, fullName);

        // 6. Update training participants
        trainingParticipantRepository.updateEmployeeName(employeeId, fullName);

        // 7. Update survey responses
        surveyResponseRepository.updateEmployeeName(employeeId, fullName);
    }

    private void updateEmployeeFields(Employee employee, Employee details) {
        if (details.getFirstName() != null)
            employee.setFirstName(details.getFirstName());
        if (details.getLastName() != null)
            employee.setLastName(details.getLastName());
        if (details.getEmail() != null)
            employee.setEmail(details.getEmail());
        if (details.getPhone() != null)
            employee.setPhone(details.getPhone());
        if (details.getDepartment() != null)
            employee.setDepartment(details.getDepartment());
        if (details.getJobTitle() != null)
            employee.setJobTitle(details.getJobTitle());
        if (details.getSalary() != null)
            employee.setSalary(details.getSalary());
        if (details.getStatus() != null)
            employee.setStatus(details.getStatus());
        if (details.getDateOfBirth() != null)
            employee.setDateOfBirth(details.getDateOfBirth());
        if (details.getGender() != null)
            employee.setGender(details.getGender());
        if (details.getEmploymentType() != null)
            employee.setEmploymentType(details.getEmploymentType());
        if (details.getHireDate() != null)
            employee.setHireDate(details.getHireDate());
        if (details.getContractEndDate() != null)
            employee.setContractEndDate(details.getContractEndDate());
        if (details.getWorkLocation() != null)
            employee.setWorkLocation(details.getWorkLocation());
        if (details.getSkills() != null)
            employee.setSkills(details.getSkills());
        if (details.getCertifications() != null)
            employee.setCertifications(details.getCertifications());
        employee.setUpdatedAt(LocalDateTime.now());
    }

    // Delete by database ID (Long)
    @org.springframework.transaction.annotation.Transactional
    public void deleteEmployee(@NonNull Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found with id: " + id));

        cleanupEmployeeResources(employee);
        employeeRepository.delete(employee);
    }

    // Delete by employee ID (String) - NEW
    @org.springframework.transaction.annotation.Transactional
    public void deleteEmployeeByEmployeeId(String employeeId) {
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with employeeId: " + employeeId));

        cleanupEmployeeResources(employee);
        employeeRepository.delete(employee);
    }

    private void cleanupEmployeeResources(Employee employee) {
        String employeeId = employee.getEmployeeId();
        // Delete associated records manually
        attendanceRepository.deleteByEmployeeId(employeeId);
        taskRepository.deleteByEmployeeId(employeeId);
        payrollRepository.deleteByEmployeeId(employeeId);
        performanceReviewRepository.deleteByEmployeeId(employeeId);

        // Cleanup other resources
        leaveRepository.deleteByEmployeeId(employeeId);
        projectMemberRepository.deleteByEmployeeId(employeeId);
        timeTrackingRepository.deleteByEmployeeId(employeeId);
        surveyResponseRepository.deleteByEmployeeId(employeeId);

        // Notifications use the database ID (Long)
        if (employee.getId() != null) {
            notificationRepository.deleteByEmployeeId(employee.getId());
        }

        // Additional cleanups for persistent 500 errors
        activityRepository.deleteByEmployeeId(employeeId);
        taskCommentRepository.deleteByEmployeeId(employeeId);
        trainingParticipantRepository.deleteByEmployeeId(employeeId);

        // Handle departments where employee is manager (set manager to null)
        java.util.List<com.employeemanagement.model.Department> departments = departmentRepository
                .findByManagerId(employeeId);
        for (com.employeemanagement.model.Department dept : departments) {
            dept.setManagerId(null);
            departmentRepository.save(dept);
        }

        // Handle projects where employee is manager (set manager to null)
        java.util.List<com.employeemanagement.model.Project> projects = projectRepository.findByManager(employeeId);
        for (com.employeemanagement.model.Project proj : projects) {
            proj.setManager(null);
            projectRepository.save(proj);
        }

        // Handle tasks assigned by employee
        java.util.List<com.employeemanagement.model.Task> assignedTasks = taskRepository.findByAssignedBy(employeeId);
        for (com.employeemanagement.model.Task task : assignedTasks) {
            task.setAssignedBy(null);
            taskRepository.save(task);
        }

        // Handle subordinates (set reporting manager to null)
        java.util.List<Employee> subordinates = employeeRepository.findByReportingManager(employeeId);
        for (Employee sub : subordinates) {
            sub.setReportingManagerId(null);
            sub.setReportingManagerName(null);
            employeeRepository.save(sub);
        }

        // Handle Performance Reviews where an Admin is reviewer
        java.util.List<com.employeemanagement.model.PerformanceReview> reviewsConducted = performanceReviewRepository
                .findByReviewerId(employeeId);
        for (com.employeemanagement.model.PerformanceReview review : reviewsConducted) {
            review.setReviewerId(null);
            review.setReviewerName(null);
            performanceReviewRepository.save(review);
        }

        // Handle Trainings created by an Admin
        java.util.List<com.employeemanagement.model.Training> createdTrainings = trainingRepository
                .findByCreatedBy(employeeId);
        for (com.employeemanagement.model.Training training : createdTrainings) {
            training.setCreatedBy(null);
            trainingRepository.save(training);
        }

        if (employee.getEmail() != null) {
            java.util.List<com.employeemanagement.model.Training> ledTrainings = trainingRepository
                    .findByTrainerEmail(employee.getEmail());
            for (com.employeemanagement.model.Training training : ledTrainings) {
                training.setTrainerEmail(null);
                training.setTrainerName(null);
                trainingRepository.save(training);
            }
        }

        // Handle Engagement Surveys created by Admin
        java.util.List<com.employeemanagement.model.EngagementSurvey> createdSurveys = engagementSurveyRepository
                .findByCreatedBy(employeeId);
        for (com.employeemanagement.model.EngagementSurvey survey : createdSurveys) {
            survey.setCreatedBy(null);
            engagementSurveyRepository.save(survey);
        }

        userRepository.deleteByEmployeeId(employeeId);
    }

    public List<Employee> getEmployeesByDepartment(String department) {
        return employeeRepository.findByDepartment(department);
    }

    public List<Employee> getEmployeesByStatus(String status) {
        return employeeRepository.findByStatus(status);
    }

    public List<Employee> searchEmployees(String keyword) {
        return employeeRepository.searchEmployees(keyword);
    }

    public long countEmployees() {
        return employeeRepository.count();
    }

    public long countEmployeesByDepartment(String department) {
        return employeeRepository.findByDepartment(department).size();
    }

    public boolean employeeExists(String employeeId) {
        return employeeRepository.findByEmployeeId(employeeId).isPresent();
    }

    public boolean emailExists(String email) {
        return employeeRepository.findByEmail(email).isPresent();
    }

    public List<Employee> getEmployeesByEmploymentType(String employmentType) {
        return employeeRepository.findByEmploymentType(employmentType);
    }

    public List<Employee> getEmployeesByWorkLocation(String workLocation) {
        return employeeRepository.findByWorkLocation(workLocation);
    }

    public List<Employee> getEmployeesWithContractsEnding(LocalDate startDate, LocalDate endDate) {
        return employeeRepository.findEmployeesWithContractEnding(startDate, endDate);
    }

    public List<Employee> getEmployeesWithBirthdaysThisMonth(int month) {
        return employeeRepository.findByBirthMonth(month);
    }

    public List<Object[]> getDepartmentStatistics() {
        return employeeRepository.countActiveEmployeesByDepartment();
    }
}