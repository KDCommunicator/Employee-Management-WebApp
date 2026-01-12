package com.employeemanagement.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.TimeTracking;

@Repository
public interface TimeTrackingRepository extends JpaRepository<TimeTracking, Long> {

    List<TimeTracking> findByEmployeeId(String employeeId);

    List<TimeTracking> findByEmployeeIdAndDate(String employeeId, LocalDate date);

    List<TimeTracking> findByEmployeeIdAndDateBetween(String employeeId, LocalDate startDate, LocalDate endDate);

    List<TimeTracking> findByDateBetween(LocalDate startDate, LocalDate endDate);

    List<TimeTracking> findByProjectId(String projectId);

    List<TimeTracking> findByTaskId(Long taskId);

    List<TimeTracking> findByActivityType(String activityType);

    List<TimeTracking> findByBillable(Boolean billable);

    @Query("SELECT tt FROM TimeTracking tt WHERE tt.employeeId = :employeeId AND tt.date >= :startDate AND tt.billable = true")
    List<TimeTracking> findBillableTimeByEmployeeAndDate(@Param("employeeId") String employeeId,
            @Param("startDate") LocalDate startDate);

    @Query("SELECT tt FROM TimeTracking tt WHERE tt.employeeId = :employeeId AND tt.date = :date AND tt.startTime IS NOT NULL AND tt.endTime IS NULL")
    List<TimeTracking> findActiveTimeEntries(@Param("employeeId") String employeeId,
            @Param("date") LocalDate date);

    @Query("SELECT SUM(tt.durationMinutes) FROM TimeTracking tt WHERE tt.employeeId = :employeeId AND tt.date BETWEEN :startDate AND :endDate")
    Long sumDurationByEmployeeAndDateRange(@Param("employeeId") String employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT tt.projectId, SUM(tt.durationMinutes) FROM TimeTracking tt WHERE tt.date BETWEEN :startDate AND :endDate GROUP BY tt.projectId")
    List<Object[]> sumDurationByProjectAndDateRange(@Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @Query("SELECT tt.activityType, SUM(tt.durationMinutes) FROM TimeTracking tt WHERE tt.employeeId = :employeeId AND tt.date BETWEEN :startDate AND :endDate GROUP BY tt.activityType")
    List<Object[]> sumDurationByActivityAndEmployee(@Param("employeeId") String employeeId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    void deleteByEmployeeId(String employeeId);
}