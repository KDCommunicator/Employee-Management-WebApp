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

import com.employeemanagement.model.Employee;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {

        // Find by email
        Optional<Employee> findByEmail(String email);

        // Find by department
        List<Employee> findByDepartment(String department);

        // Find by status
        List<Employee> findByStatus(String status);

        // Find by employee ID
        Optional<Employee> findByEmployeeId(String employeeId);

        // Find by employment type
        List<Employee> findByEmploymentType(String employmentType);

        // Find by employee category
        List<Employee> findByEmployeeCategory(String category);

        // Find by work location
        List<Employee> findByWorkLocation(String workLocation);

        // Find by department and status
        List<Employee> findByDepartmentAndStatus(String department, String status);

        @Query("SELECT e FROM Employee e WHERE e.reportingManagerId = :managerId")
        List<Employee> findByReportingManager(@Param("managerId") String managerId);

        @Modifying
        @Transactional
        @Query("UPDATE Employee e SET e.reportingManagerName = :managerName WHERE e.reportingManagerId = :managerId")
        void updateReportingManagerName(@Param("managerId") String managerId, @Param("managerName") String managerName);

        // Find employees by hire date range
        @Query("SELECT e FROM Employee e WHERE e.hireDate BETWEEN :startDate AND :endDate")
        List<Employee> findByHireDateBetween(
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        // Find employees with contracts ending soon
        @Query("SELECT e FROM Employee e WHERE e.contractEndDate BETWEEN :startDate AND :endDate")
        List<Employee> findEmployeesWithContractEnding(
                        @Param("startDate") LocalDate startDate,
                        @Param("endDate") LocalDate endDate);

        // Find employees with birthdays this month
        @Query(value = "SELECT * FROM employees WHERE CAST(strftime('%m', date_of_birth) AS INTEGER) = :month", nativeQuery = true)
        List<Employee> findByBirthMonth(@Param("month") int month);

        // Search employees by name or email
        @Query("SELECT e FROM Employee e WHERE " +
                        "LOWER(e.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(e.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(e.email) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(e.employeeId) LIKE LOWER(CONCAT('%', :keyword, '%'))")
        List<Employee> searchEmployees(@Param("keyword") String keyword);

        // Get department statistics
        @Query("SELECT e.department, COUNT(e) FROM Employee e WHERE e.status = 'ACTIVE' GROUP BY e.department")
        List<Object[]> countActiveEmployeesByDepartment();

        // Get employment type statistics
        @Query("SELECT e.employmentType, COUNT(e) FROM Employee e WHERE e.status = 'ACTIVE' GROUP BY e.employmentType")
        List<Object[]> countActiveEmployeesByType();

        // Find top performers
        @Query("SELECT e FROM Employee e WHERE e.performanceRating >= :minRating ORDER BY e.performanceRating DESC")
        List<Employee> findTopPerformers(@Param("minRating") Double minRating);

        // Find employees due for review
        @Query("SELECT e FROM Employee e WHERE e.nextReviewDate <= :date AND e.status = 'ACTIVE'")
        List<Employee> findEmployeesDueForReview(@Param("date") LocalDate date);

        // Get average salary by department
        @Query("SELECT e.department, AVG(e.salary) FROM Employee e WHERE e.salary IS NOT NULL GROUP BY e.department")
        List<Object[]> getAverageSalaryByDepartment();

        // Find by multiple statuses
        @Query("SELECT e FROM Employee e WHERE e.status IN :statuses")
        List<Employee> findByStatusIn(@Param("statuses") List<String> statuses);

        // Count total employees by status
        @Query("SELECT COUNT(e) FROM Employee e WHERE e.status = :status")
        Long countByStatus(@Param("status") String status);

        // Find employees with no manager
        @Query("SELECT e FROM Employee e WHERE e.reportingManagerId IS NULL OR e.reportingManagerId = ''")
        List<Employee> findEmployeesWithoutManager();

        Long countBySalaryStructureId(Long salaryStructureId);

        List<Employee> findBySalaryStructureId(Long salaryStructureId);
}