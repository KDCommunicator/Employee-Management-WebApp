package com.employeemanagement.repository;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.Payroll;

@Repository
public interface PayrollRepository extends JpaRepository<Payroll, Long> {

    List<Payroll> findByEmployeeId(String employeeId);

    List<Payroll> findByPayMonth(YearMonth payMonth);

    Optional<Payroll> findByEmployeeIdAndPayMonth(String employeeId, YearMonth payMonth);

    // Added to fix PayrollService errors
    List<Payroll> findByEmployeeIdAndPayMonthBetween(String employeeId, YearMonth start, YearMonth end);

    // Added to fix PayrollService errors (handling parameter order variations)
    Optional<Payroll> findByPayMonthAndEmployeeId(YearMonth payMonth, String employeeId);

    List<Payroll> findByPayrollStatus(String status);

    List<Payroll> findByEmployeeIdAndPayrollStatus(String employeeId, String status);

    @Query("SELECT SUM(p.netSalary) FROM Payroll p WHERE p.payMonth = :payMonth")
    Double calculateTotalNetSalaryByMonth(@Param("payMonth") YearMonth payMonth);

    @Query("SELECT p FROM Payroll p WHERE p.employeeId = :employeeId ORDER BY p.payMonth DESC")
    List<Payroll> findRecentByEmployeeId(@Param("employeeId") String employeeId);

    List<Payroll> findTop12ByOrderByPayMonthDesc();

    // Also add this method for convenience
    @Query(value = "SELECT * FROM payrolls ORDER BY pay_month DESC LIMIT 12", nativeQuery = true)
    List<Payroll> findTop12Payrolls();

    @Modifying
    @Transactional
    @Query("DELETE FROM Payroll p WHERE p.employeeId = :employeeId")
    void deleteByEmployeeId(@Param("employeeId") String employeeId);
}