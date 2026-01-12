package com.employeemanagement.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.Leave;

@Repository
public interface LeaveRepository extends JpaRepository<Leave, Long> {

        // Find by employee ID
        List<Leave> findByEmployeeId(String employeeId);

        // Find by status
        List<Leave> findByStatus(String status);

        // Find by leave type
        List<Leave> findByLeaveType(String leaveType);

        // Find by employee and status
        List<Leave> findByEmployeeIdAndStatus(String employeeId, String status);

        // Find by date range
        @Query("SELECT l FROM Leave l WHERE l.startDate <= :endDate AND l.endDate >= :startDate")
        List<Leave> findByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

        // Find pending leaves
        @Query("SELECT l FROM Leave l WHERE l.status = 'PENDING' ORDER BY l.appliedOn ASC")
        List<Leave> findPendingLeaves();

        // Find approved leaves for an employee
        @Query("SELECT l FROM Leave l WHERE l.employeeId = :employeeId AND l.status = 'APPROVED' ORDER BY l.startDate DESC")
        List<Leave> findApprovedLeavesByEmployee(@Param("employeeId") String employeeId);

        // Count leaves by status
        @Query("SELECT COUNT(l) FROM Leave l WHERE l.status = :status")
        long countByStatus(@Param("status") String status);

        // Find overlapping leaves for an employee
        @Query("SELECT l FROM Leave l WHERE l.employeeId = :employeeId AND l.status != 'REJECTED' AND " +
                        "((l.startDate <= :endDate AND l.endDate >= :startDate))")
        List<Leave> findOverlappingLeaves(@Param("employeeId") String employeeId,
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        @org.springframework.data.jpa.repository.Modifying
        @org.springframework.transaction.annotation.Transactional
        @Query("DELETE FROM Leave l WHERE l.employeeId = :employeeId")
        void deleteByEmployeeId(@Param("employeeId") String employeeId);
}
