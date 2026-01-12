package com.employeemanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.employeemanagement.model.Activity;

@Repository
public interface ActivityRepository extends JpaRepository<Activity, Long> {

    List<Activity> findTop10ByOrderByCreatedAtDesc();

    List<Activity> findByEmployeeIdOrderByCreatedAtDesc(String employeeId);

    @Query(value = "SELECT * FROM activities ORDER BY created_at DESC LIMIT :limit", nativeQuery = true)
    List<Activity> findRecentActivities(@Param("limit") int limit);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.transaction.annotation.Transactional
    void deleteByEmployeeId(String employeeId);
}
