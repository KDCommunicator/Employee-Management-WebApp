package com.employeemanagement.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.JobApplication;
import com.employeemanagement.repository.JobApplicationRepository;

@Service
public class JobApplicationService {

    @Autowired
    private JobApplicationRepository jobApplicationRepository;

    public JobApplication apply(JobApplication application) {
        if (jobApplicationRepository.existsByPositionIdAndEmployeeId(application.getPositionId(),
                application.getEmployeeId())) {
            throw new IllegalStateException("You have already applied for this position.");
        }
        return jobApplicationRepository.save(application);
    }

    public List<JobApplication> getApplicationsByPosition(Long positionId) {
        return jobApplicationRepository.findByPositionId(positionId);
    }

    public List<JobApplication> getApplicationsByEmployee(String employeeId) {
        return jobApplicationRepository.findByEmployeeId(employeeId);
    }

    public boolean hasApplied(Long positionId, String employeeId) {
        return jobApplicationRepository.existsByPositionIdAndEmployeeId(positionId, employeeId);
    }

    public Optional<JobApplication> getApplication(Long id) {
        if (id == null)
            return Optional.empty();
        return jobApplicationRepository.findById(id);
    }

    public JobApplication updateStatus(Long id, String status) {
        if (id == null)
            throw new IllegalArgumentException("Application ID cannot be null");
        return jobApplicationRepository.findById(id).map(app -> {
            app.setStatus(status);
            return jobApplicationRepository.save(app);
        }).orElseThrow(() -> new RuntimeException("Application not found"));
    }
}
