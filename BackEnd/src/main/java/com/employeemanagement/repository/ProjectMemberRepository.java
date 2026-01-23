package com.employeemanagement.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.ProjectMember;

@Repository
public interface ProjectMemberRepository extends JpaRepository<ProjectMember, Long> {
    List<ProjectMember> findByProjectId(Long projectId);

    List<ProjectMember> findByEmployeeId(String employeeId);

    @Modifying
    @Transactional
    @Query("UPDATE ProjectMember pm SET pm.employeeName = :employeeName WHERE pm.employeeId = :employeeId")
    void updateEmployeeName(@Param("employeeId") String employeeId,
            @Param("employeeName") String employeeName);

    Optional<ProjectMember> findByProjectIdAndEmployeeId(Long projectId, String employeeId);

    @Modifying
    @Transactional
    void deleteByEmployeeId(String employeeId);
}
