package com.employeemanagement.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.PerformanceReview;

@Repository
public interface PerformanceReviewRepository extends JpaRepository<PerformanceReview, Long> {

        List<PerformanceReview> findByEmployeeId(String employeeId);

        List<PerformanceReview> findByReviewerId(String reviewerId);

        @Modifying
        @Transactional
        @Query("UPDATE PerformanceReview pr SET pr.reviewerName = :reviewerName WHERE pr.reviewerId = :reviewerId")
        void updateReviewerName(@Param("reviewerId") String reviewerId, @Param("reviewerName") String reviewerName);

        List<PerformanceReview> findByReviewStatus(String status);

        List<PerformanceReview> findByReviewPeriod(String period);

        List<PerformanceReview> findByReviewDateBetween(LocalDate startDate, LocalDate endDate);

        Optional<PerformanceReview> findByReviewId(String reviewId);

        List<PerformanceReview> findByEmployeeIdAndReviewDateBetween(String employeeId, LocalDate startDate,
                        LocalDate endDate);

        @Query("SELECT pr FROM PerformanceReview pr WHERE pr.employeeId = :employeeId AND pr.reviewStatus = :status")
        List<PerformanceReview> findByEmployeeIdAndStatus(@Param("employeeId") String employeeId,
                        @Param("status") String status);

        @Query("SELECT pr FROM PerformanceReview pr WHERE pr.employeeId IN :employeeIds AND pr.reviewDate >= :date")
        List<PerformanceReview> findByEmployeeIdsAndReviewDateAfter(@Param("employeeIds") List<String> employeeIds,
                        @Param("date") LocalDate date);

        @Query("SELECT pr FROM PerformanceReview pr ORDER BY pr.reviewDate DESC")
        List<PerformanceReview> findAllByOrderByReviewDateDesc();

        // FIXED: Add this method with exact Spring Data JPA naming convention
        List<PerformanceReview> findTop5ByOrderByReviewDateDesc();

        // Keep your default method as backup
        default List<PerformanceReview> findTop5ByOrderByReviewDateDescDefault() {
                return findAllByOrderByReviewDateDesc().stream().limit(5).toList();
        }

        @Query("SELECT AVG(pr.overallRating) FROM PerformanceReview pr WHERE pr.employeeId = :employeeId AND pr.overallRating IS NOT NULL")
        Double findAverageRatingByEmployee(@Param("employeeId") String employeeId);

        @Query("SELECT pr FROM PerformanceReview pr WHERE pr.nextReviewDate BETWEEN :startDate AND :endDate")
        List<PerformanceReview> findByNextReviewDateBetween(@Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        // Add this method for better pagination
        @Query(value = "SELECT * FROM performance_reviews ORDER BY review_date DESC LIMIT 5", nativeQuery = true)
        List<PerformanceReview> findTop5Reviews();

        @Modifying
        @Transactional
        @Query("DELETE FROM PerformanceReview pr WHERE pr.employeeId = :employeeId")
        void deleteByEmployeeId(@Param("employeeId") String employeeId);
}