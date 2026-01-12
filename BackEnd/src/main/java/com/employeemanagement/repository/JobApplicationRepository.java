package com.employeemanagement.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.JobApplication;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByPositionId(Long positionId);

    List<JobApplication> findByEmployeeId(String employeeId);

    Optional<JobApplication> findByPositionIdAndEmployeeId(Long positionId, String employeeId);

    boolean existsByPositionIdAndEmployeeId(Long positionId, String employeeId);
}
