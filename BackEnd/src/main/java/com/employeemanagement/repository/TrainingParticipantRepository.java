package com.employeemanagement.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.TrainingParticipant;

@Repository
public interface TrainingParticipantRepository extends JpaRepository<TrainingParticipant, Long> {

        // Find all participants for a specific training
        List<TrainingParticipant> findByTrainingId(Long trainingId);

        // Find all trainings for a specific employee
        List<TrainingParticipant> findByEmployeeId(String employeeId);

        @Modifying
        @Transactional
        @Query("UPDATE TrainingParticipant tp SET tp.employeeName = :employeeName WHERE tp.employeeId = :employeeId")
        void updateEmployeeName(@Param("employeeId") String employeeId,
                        @Param("employeeName") String employeeName);

        // Find specific participant for a training
        List<TrainingParticipant> findByTrainingIdAndEmployeeId(Long trainingId, String employeeId);

        // Find participants by attendance status
        List<TrainingParticipant> findByAttendanceStatus(String attendanceStatus);

        // Find participants by completion status
        List<TrainingParticipant> findByCompletionStatus(String completionStatus);

        // Find participants with certificates issued
        List<TrainingParticipant> findByCertificateIssued(Boolean certificateIssued);

        // Find participants who completed training within date range
        @Query("SELECT tp FROM TrainingParticipant tp WHERE tp.completionDate BETWEEN :startDate AND :endDate")
        List<TrainingParticipant> findCompletedBetweenDates(
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        // Find participants registered within date range
        @Query("SELECT tp FROM TrainingParticipant tp WHERE tp.registrationDate BETWEEN :startDate AND :endDate")
        List<TrainingParticipant> findRegisteredBetweenDates(
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        // Count participants for a specific training
        @Query("SELECT COUNT(tp) FROM TrainingParticipant tp WHERE tp.trainingId = :trainingId")
        Long countByTrainingId(@Param("trainingId") Long trainingId);

        // Count participants by training and status
        @Query("SELECT COUNT(tp) FROM TrainingParticipant tp WHERE tp.trainingId = :trainingId AND tp.attendanceStatus = :attendanceStatus")
        Long countByTrainingIdAndAttendanceStatus(
                        @Param("trainingId") Long trainingId,
                        @Param("attendanceStatus") String attendanceStatus);

        // Count participants by training and completion status
        @Query("SELECT COUNT(tp) FROM TrainingParticipant tp WHERE tp.trainingId = :trainingId AND tp.completionStatus = :completionStatus")
        Long countByTrainingIdAndCompletionStatus(
                        @Param("trainingId") Long trainingId,
                        @Param("completionStatus") String completionStatus);

        // Find participants who have completed but don't have certificates
        @Query("SELECT tp FROM TrainingParticipant tp WHERE tp.completionStatus = 'COMPLETED' AND tp.certificateIssued = false")
        List<TrainingParticipant> findCompletedWithoutCertificate();

        // Find participants who attended but didn't complete
        @Query("SELECT tp FROM TrainingParticipant tp WHERE tp.attendanceStatus = 'ATTENDED' AND tp.completionStatus != 'COMPLETED'")
        List<TrainingParticipant> findAttendedButNotCompleted();

        // Calculate average score for a training
        @Query("SELECT AVG(tp.finalScore) FROM TrainingParticipant tp WHERE tp.trainingId = :trainingId AND tp.finalScore IS NOT NULL")
        Double calculateAverageScoreByTraining(@Param("trainingId") Long trainingId);

        // Get participant count by department for a training
        @Query("SELECT tp.department, COUNT(tp) FROM TrainingParticipant tp WHERE tp.trainingId = :trainingId GROUP BY tp.department")
        List<Object[]> countParticipantsByDepartment(@Param("trainingId") Long trainingId);

        // Find upcoming training participants (trainings starting in future)
        @Query(value = "SELECT tp.* FROM training_participants tp JOIN trainings t ON tp.training_id = t.id WHERE t.start_date > date('now')", nativeQuery = true)
        List<TrainingParticipant> findUpcomingTrainingParticipants();

        // Find participants with pending feedback
        @Query("SELECT tp FROM TrainingParticipant tp WHERE tp.feedbackSubmitted = false AND tp.completionStatus = 'COMPLETED'")
        List<TrainingParticipant> findParticipantsWithPendingFeedback();

        // Check if employee is already registered for overlapping training dates
        @Query("SELECT tp FROM TrainingParticipant tp JOIN Training t ON tp.trainingId = t.id " +
                        "WHERE tp.employeeId = :employeeId AND " +
                        "((t.startDate <= :endDate AND t.endDate >= :startDate) OR " +
                        "(t.startDate BETWEEN :startDate AND :endDate))")
        List<TrainingParticipant> findOverlappingRegistrations(
                        @Param("employeeId") String employeeId,
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        // Get top performers by training
        @Query("SELECT tp FROM TrainingParticipant tp WHERE tp.trainingId = :trainingId AND tp.finalScore IS NOT NULL ORDER BY tp.finalScore DESC")
        List<TrainingParticipant> findTopPerformersByTraining(@Param("trainingId") Long trainingId);

        // Find participants who need reminders (upcoming trainings in next 3 days)
        @Query("SELECT tp FROM TrainingParticipant tp JOIN Training t ON tp.trainingId = t.id " +
                        "WHERE t.startDate BETWEEN :today AND :endDate " +
                        "AND tp.reminderSent = false")
        List<TrainingParticipant> findParticipantsNeedingReminders(@Param("today") LocalDate today,
                        @Param("endDate") LocalDate endDate);

        @Modifying
        @Transactional
        void deleteByEmployeeId(String employeeId);
}