package com.employeemanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.TaskComment;

@Repository
public interface TaskCommentRepository extends JpaRepository<TaskComment, Long> {

    List<TaskComment> findByTaskIdOrderByCreatedAtDesc(Long taskId);

    List<TaskComment> findByEmployeeIdOrderByCreatedAtDesc(String employeeId);

    @Modifying
    @Transactional
    @Query("UPDATE TaskComment tc SET tc.employeeName = :employeeName WHERE tc.employeeId = :employeeId")
    void updateEmployeeName(@Param("employeeId") String employeeId,
            @Param("employeeName") String employeeName);

    @Modifying
    @Transactional
    void deleteByEmployeeId(String employeeId);
}
