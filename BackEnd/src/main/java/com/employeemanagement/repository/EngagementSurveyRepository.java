package com.employeemanagement.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.EngagementSurvey;

@Repository
public interface EngagementSurveyRepository extends JpaRepository<EngagementSurvey, Long> {

    List<EngagementSurvey> findBySurveyType(String surveyType);

    List<EngagementSurvey> findByFrequency(String frequency);

    List<EngagementSurvey> findByStatus(String status);

    List<EngagementSurvey> findByStartDateBetween(LocalDate startDate, LocalDate endDate);

    List<EngagementSurvey> findByTargetDepartment(String department);

    Optional<EngagementSurvey> findBySurveyId(String surveyId);

    @Query(value = "SELECT * FROM engagement_surveys WHERE start_date <= date('now') AND end_date >= date('now')", nativeQuery = true)
    List<EngagementSurvey> findActiveSurveys();

    @Query(value = "SELECT * FROM engagement_surveys WHERE end_date < date('now') AND status = 'ACTIVE'", nativeQuery = true)
    List<EngagementSurvey> findExpiredSurveys();

    @Query(value = "SELECT * FROM engagement_surveys WHERE start_date > date('now') AND status = 'DRAFT'", nativeQuery = true)
    List<EngagementSurvey> findUpcomingSurveys();

    @Query("SELECT es FROM EngagementSurvey es WHERE LOWER(es.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(es.description) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<EngagementSurvey> searchByKeyword(@Param("keyword") String keyword);

    @Query("SELECT es FROM EngagementSurvey es WHERE es.targetDepartment = :department OR es.targetDepartment = 'ALL'")
    List<EngagementSurvey> findByDepartmentOrAll(@Param("department") String department);

    List<EngagementSurvey> findByCreatedBy(String createdBy);
}