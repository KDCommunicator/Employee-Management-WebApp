package com.employeemanagement.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional; // Add this import

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.Training;

@Repository
public interface TrainingRepository extends JpaRepository<Training, Long> {

    List<Training> findByTrainingType(String type);

    List<Training> findByStatus(String status);

    List<Training> findByProvider(String provider);

    List<Training> findByStartDateBetween(LocalDate startDate, LocalDate endDate);

    List<Training> findByStartDateAfter(LocalDate date);

    @Query(value = "SELECT * FROM trainings WHERE end_date < date('now') AND status = 'ONGOING'", nativeQuery = true)
    List<Training> findCompletedTrainings();

    @Query(value = "SELECT * FROM trainings WHERE start_date <= date('now') AND end_date >= date('now') AND status = 'UPCOMING'", nativeQuery = true)
    List<Training> findOngoingTrainings();

    @Query(value = "SELECT * FROM trainings WHERE start_date > date('now') AND status = 'UPCOMING'", nativeQuery = true)
    List<Training> findUpcomingTrainings();

    Optional<Training> findByTrainingId(String trainingId); // This line needs Optional import

    @Query("SELECT t FROM Training t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Training> searchByKeyword(@Param("keyword") String keyword);

    @Query("SELECT t FROM Training t WHERE t.maxParticipants > t.currentParticipants AND t.status = 'UPCOMING'")
    List<Training> findAvailableTrainings();

    List<Training> findByCreatedBy(String createdBy);

    List<Training> findByTrainerEmail(String trainerEmail);
}