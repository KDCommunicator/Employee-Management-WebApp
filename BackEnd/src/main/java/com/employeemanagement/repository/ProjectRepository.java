package com.employeemanagement.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.Project;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    java.util.List<Project> findByManager(String manager);

    @org.springframework.data.jpa.repository.Query("SELECT p FROM Project p WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    java.util.List<Project> searchByKeyword(@org.springframework.data.repository.query.Param("keyword") String keyword);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT p FROM Project p LEFT JOIN ProjectMember pm ON p.id = pm.projectId WHERE pm.employeeId = :employeeId OR p.manager = :employeeId")
    java.util.List<Project> findByEmployeeId(
            @org.springframework.data.repository.query.Param("employeeId") String employeeId);
}
