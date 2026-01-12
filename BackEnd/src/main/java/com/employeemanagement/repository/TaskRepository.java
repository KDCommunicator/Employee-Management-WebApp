package com.employeemanagement.repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.Task;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

        List<Task> findByEmployeeId(String employeeId);

        List<Task> findByStatus(String status);

        List<Task> findByPriority(String priority);

        List<Task> findByDueDateBefore(LocalDate date);

        List<Task> findByEmployeeIdAndStatus(String employeeId, String status);

        // Added to fix TaskService errors
        List<Task> findByEmployeeIdAndStatusAndPriority(String employeeId, String status, String priority);

        // Added to fix TaskService errors
        List<Task> findByEmployeeIdAndPriority(String employeeId, String priority);

        // Added to fix TaskService errors
        List<Task> findByStatusAndPriority(String status, String priority);

        // Added to fix TaskService errors
        List<Task> findByProjectId(String projectId);

        List<Task> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

        List<Task> findByEmployeeIdAndCreatedAtBetween(String employeeId, LocalDateTime start, LocalDateTime end);

        @Query("SELECT COUNT(t) FROM Task t WHERE t.employeeId = :employeeId AND t.status = 'COMPLETED'")
        Long countCompletedTasksByEmployee(@Param("employeeId") String employeeId);

        @Query("SELECT COUNT(t) FROM Task t WHERE t.employeeId = :employeeId AND t.status != 'COMPLETED' AND t.dueDate < :date")
        Long countOverdueTasksByEmployee(@Param("employeeId") String employeeId, @Param("date") LocalDate date);

        List<Task> findByEmployeeIdAndDueDateBeforeAndStatusNot(String employeeId, LocalDate dueDate, String status);

        @Modifying
        @Transactional
        @Query("DELETE FROM Task t WHERE t.employeeId = :employeeId")
        void deleteByEmployeeId(@Param("employeeId") String employeeId);

        List<Task> findByAssignedBy(String assignedBy);

        @Query("SELECT t FROM Task t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
        List<Task> searchByKeyword(@Param("keyword") String keyword);
}