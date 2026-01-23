package com.employeemanagement.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.Project;
import com.employeemanagement.model.ProjectMember;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.ProjectMemberRepository;
import com.employeemanagement.repository.ProjectRepository;

@Service
public class ProjectService {

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectMemberRepository projectMemberRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    public Optional<Project> getProjectById(Long id) {
        return projectRepository.findById(id);
    }

    public List<Project> getProjectsByEmployee(String employeeId) {
        return projectRepository.findByEmployeeId(employeeId);
    }

    @Transactional
    public Project createProject(Project project) {
        project.setCreatedAt(LocalDateTime.now());
        project.setUpdatedAt(LocalDateTime.now());
        if (project.getStatus() == null)
            project.setStatus("PLANNED");
        return projectRepository.save(project);
    }

    @Transactional
    public Project updateProject(Long id, Project projectDetails) {
        return projectRepository.findById(id)
                .map(project -> {
                    project.setName(projectDetails.getName());
                    project.setDescription(projectDetails.getDescription());
                    project.setStatus(projectDetails.getStatus());
                    project.setPriority(projectDetails.getPriority());
                    project.setProgress(projectDetails.getProgress());
                    project.setStartDate(projectDetails.getStartDate());
                    project.setEndDate(projectDetails.getEndDate());
                    project.setManager(projectDetails.getManager());
                    project.setTeamSize(projectDetails.getTeamSize());
                    project.setTotalTasks(projectDetails.getTotalTasks());
                    project.setTasksCompleted(projectDetails.getTasksCompleted());
                    project.setBudget(projectDetails.getBudget());
                    project.setSpent(projectDetails.getSpent());
                    project.setUpdatedAt(LocalDateTime.now());
                    return projectRepository.save(project);
                })
                .orElseThrow(() -> new RuntimeException("Project not found with id: " + id));
    }

    @Transactional
    public void deleteProject(Long id) {
        // Delete all project members first
        List<ProjectMember> members = projectMemberRepository.findByProjectId(id);
        projectMemberRepository.deleteAll(members);

        projectRepository.deleteById(id);
    }

    // Project Member Management
    public List<ProjectMember> getProjectMembers(Long projectId) {
        return projectMemberRepository.findByProjectId(projectId);
    }

    @Transactional
    public ProjectMember addProjectMember(ProjectMember member) {
        Optional<ProjectMember> existing = projectMemberRepository.findByProjectIdAndEmployeeId(member.getProjectId(),
                member.getEmployeeId());
        if (existing.isPresent()) {
            return existing.get();
        }

        ProjectMember saved = projectMemberRepository.save(member);
        updateTeamSize(member.getProjectId());

        // Send notification to assigned employee
        if (member.getEmployeeId() != null && member.getProjectId() != null) {
            Optional<Employee> employee = employeeRepository.findByEmployeeId(member.getEmployeeId());
            Optional<Project> project = projectRepository.findById(member.getProjectId());

            if (employee.isPresent() && employee.get().getId() != null && project.isPresent()) {
                String link = "/tasks/projects/" + member.getProjectId();
                notificationService.createNotification(
                        "New Project Assignment",
                        "You have been added to project: " + project.get().getName(),
                        "info",
                        employee.get().getId(),
                        link);
            }
        }

        return saved;
    }

    @Transactional
    public void removeProjectMember(Long projectId, String employeeId) {
        projectMemberRepository.findByProjectIdAndEmployeeId(projectId, employeeId)
                .ifPresent(member -> {
                    projectMemberRepository.delete(member);
                    updateTeamSize(projectId);
                });
    }

    private void updateTeamSize(Long projectId) {
        projectRepository.findById(projectId).ifPresent(project -> {
            List<ProjectMember> members = projectMemberRepository.findByProjectId(projectId);
            project.setTeamSize(members.size());
            projectRepository.save(project);
        });
    }
}
