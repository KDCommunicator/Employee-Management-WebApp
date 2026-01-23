package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.Attendance;
import com.employeemanagement.model.Employee;
import com.employeemanagement.model.Payroll;
import com.employeemanagement.repository.AttendanceRepository;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.PayrollRepository;

@Service
@Transactional
public class PayrollService {

    @Autowired
    private PayrollRepository payrollRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Payroll> getPayrolls(YearMonth yearMonth, String employeeId) {
        if (yearMonth != null && employeeId != null) {
            return payrollRepository.findByEmployeeIdAndPayMonthBetween(
                    employeeId, yearMonth, yearMonth);
        } else if (yearMonth != null) {
            return payrollRepository.findByPayMonth(yearMonth);
        } else if (employeeId != null) {
            return payrollRepository.findByEmployeeId(employeeId);
        } else {
            return payrollRepository.findAll();
        }
    }

    public Optional<Payroll> getPayrollById(Long id) {
        return payrollRepository.findById(id);
    }

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Transactional
    public List<Payroll> generatePayroll(YearMonth month, List<String> employeeIds) {
        List<Payroll> generatedPayrolls = new ArrayList<>();
        LocalDate paymentDate = LocalDate.of(month.getYear(), month.getMonth(), 25); // Pay on 25th
        LocalDate startDate = month.atDay(1);
        LocalDate endDate = month.atEndOfMonth();

        // If specific employee IDs provided, process only those
        List<Employee> employees;
        if (employeeIds != null && !employeeIds.isEmpty()) {
            employees = new ArrayList<>();
            for (String employeeId : employeeIds) {
                employeeRepository.findByEmployeeId(employeeId)
                        .ifPresent(employees::add);
            }
        } else {
            // Process all active employees
            employees = employeeRepository.findByStatus("ACTIVE");
        }

        for (Employee employee : employees) {
            // Check if payroll already exists for this employee and month
            Optional<Payroll> existingPayroll = payrollRepository
                    .findByPayMonthAndEmployeeId(month, employee.getEmployeeId());

            if (existingPayroll.isPresent()) {
                // Update existing payroll with new calculations
                Payroll payroll = existingPayroll.get();

                List<Attendance> attendanceRecords = attendanceRepository
                        .findByEmployeeIdAndDateBetween(
                                employee.getEmployeeId(), startDate, endDate);

                int totalWorkingDays = month.lengthOfMonth();
                int presentDays = 0;
                int lateDays = 0;
                int halfDays = 0;
                int overtimeDays = 0;

                for (com.employeemanagement.model.Attendance att : attendanceRecords) {
                    if ("PRESENT".equalsIgnoreCase(att.getStatus()) || "ON_TIME".equalsIgnoreCase(att.getStatus())) {
                        presentDays++;
                    } else if ("LATE".equalsIgnoreCase(att.getStatus())) {
                        presentDays++;
                        lateDays++;
                    } else if ("HALF_DAY".equalsIgnoreCase(att.getStatus())) {
                        halfDays++;
                    }
                }

                double effectivePresentDays = presentDays + (halfDays * 0.5);
                int absentDays = totalWorkingDays - (int) Math.ceil(effectivePresentDays);
                if (absentDays < 0)
                    absentDays = 0;

                // Create updated payroll object
                Payroll updatedData = createPayrollForEmployee(employee, month, paymentDate,
                        totalWorkingDays, (int) effectivePresentDays, absentDays, lateDays, overtimeDays);

                // Copy relevant fields back to the managed entity
                payroll.setBasicSalary(updatedData.getBasicSalary());
                payroll.setHra(updatedData.getHra());
                payroll.setSpecialAllowance(updatedData.getSpecialAllowance());
                payroll.setTotalEarnings(updatedData.getTotalEarnings());
                payroll.setPfDeduction(updatedData.getPfDeduction());
                payroll.setEsiDeduction(updatedData.getEsiDeduction());
                payroll.setTds(updatedData.getTds());
                payroll.setProfessionalTax(updatedData.getProfessionalTax());
                payroll.setOtherDeductions(updatedData.getOtherDeductions());
                payroll.setTotalDeductions(updatedData.getTotalDeductions());
                payroll.setNetSalary(updatedData.getNetSalary()); // This now has the Math.max(0, ...) cap
                payroll.setAbsentDays(absentDays);
                payroll.setPresentDays((int) effectivePresentDays);
                // ... other fields are updated in createPayrollForEmployee but we need to
                // ensure they reflect here

                generatedPayrolls.add(payrollRepository.save(payroll));
            } else {

                List<Attendance> attendanceRecords = attendanceRepository
                        .findByEmployeeIdAndDateBetween(
                                employee.getEmployeeId(), startDate, endDate);

                int totalWorkingDays = month.lengthOfMonth();
                int presentDays = 0;
                int lateDays = 0;
                int halfDays = 0;
                int overtimeDays = 0;

                for (com.employeemanagement.model.Attendance att : attendanceRecords) {
                    if ("PRESENT".equalsIgnoreCase(att.getStatus()) || "ON_TIME".equalsIgnoreCase(att.getStatus())) {
                        presentDays++;
                    } else if ("LATE".equalsIgnoreCase(att.getStatus())) {
                        presentDays++;
                        lateDays++;
                    } else if ("HALF_DAY".equalsIgnoreCase(att.getStatus())) {
                        halfDays++;
                    }
                }

                double effectivePresentDays = presentDays + (halfDays * 0.5);
                int absentDays = totalWorkingDays - (int) Math.ceil(effectivePresentDays);
                if (absentDays < 0)
                    absentDays = 0;

                // Create new payroll
                Payroll payroll = createPayrollForEmployee(employee, month, paymentDate,
                        totalWorkingDays, (int) effectivePresentDays, absentDays, lateDays, overtimeDays);

                Payroll saved = payrollRepository.save(payroll);
                if (saved != null) {
                    generatedPayrolls.add(saved);
                }
            }
        }

        return generatedPayrolls;
    }

    // Create payroll record for an employee
    private Payroll createPayrollForEmployee(Employee employee, YearMonth month, LocalDate paymentDate,
            int totalWorkingDays, int presentDays, int absentDays, int lateDays, int overtimeDays) {
        Payroll payroll = new Payroll();

        // Basic employee information
        payroll.setEmployeeId(employee.getEmployeeId());
        payroll.setPayMonth(month);
        payroll.setPaymentDate(paymentDate);
        payroll.setPayPeriod("MONTHLY");

        // Calculate earnings based on attendance
        double basicSalary = employee.getSalary() != null ? employee.getSalary() : 0;

        // Pro-rata basic salary if meaningless to pay for absent days
        // Formula: (Basic / TotalDays) * PresentDays
        // For now, let's keep full salary but add absent deduction

        double hra = basicSalary * 0.40; // 40% of basic as HRA
        double specialAllowance = basicSalary * 0.20; // 20% as special allowance

        payroll.setBasicSalary(basicSalary);
        payroll.setHra(hra);
        payroll.setSpecialAllowance(specialAllowance);
        payroll.setBonus(0.0);
        payroll.setOvertimePay(0.0);
        payroll.setIncentives(0.0);
        payroll.setOtherAllowances(0.0);

        double totalEarnings = basicSalary + hra + specialAllowance;
        payroll.setTotalEarnings(totalEarnings);

        // Calculate deductions
        double pfDeduction = basicSalary * 0.12; // 12% PF
        double esiDeduction = basicSalary * 0.0175; // 1.75% ESI
        double tds = calculateTDS(totalEarnings);
        double professionalTax = 200.0;

        // Absent Deduction: (Gross / TotalDays) * AbsentDays
        // Using basic+hra+special for per-day calculation
        double perDaySalary = totalEarnings / totalWorkingDays;
        double absentDeduction = perDaySalary * absentDays;

        payroll.setPfDeduction(pfDeduction);
        payroll.setEsiDeduction(esiDeduction);
        payroll.setTds(tds);
        payroll.setProfessionalTax(professionalTax);
        payroll.setLoanDeduction(0.0);
        payroll.setOtherDeductions(0.0); // Can include absent deduction here if preferred, or subtract from earnings

        // To make it explicit, let's add absent to 'Other Deductions' or keep separate
        // column if entity allows.
        // The Entity has 'absentDays' but maybe not explicit column for
        // 'absentDeduction' amount.
        // We will add it to 'Other Deductions' for now or 'Loss of Pay'
        payroll.setOtherDeductions(absentDeduction);

        double totalDeductions = pfDeduction + esiDeduction + tds + professionalTax + absentDeduction;
        payroll.setTotalDeductions(totalDeductions);

        // Calculate final amounts
        payroll.setGrossSalary(totalEarnings);
        payroll.setNetSalary(Math.max(0.0, totalEarnings - totalDeductions));

        // Set attendance summary
        payroll.setTotalWorkingDays(totalWorkingDays);
        payroll.setPresentDays(presentDays);
        payroll.setAbsentDays(absentDays);
        payroll.setLeaveDays(0); // If you track authorized leave separately
        payroll.setLateDays(lateDays);
        payroll.setOvertimeDays(overtimeDays);

        // Set status and metadata
        payroll.setPayrollStatus("PROCESSED");
        payroll.setPaymentMode("BANK_TRANSFER");
        payroll.setTransactionId("TXN" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        payroll.setGeneratedBy("SYSTEM");
        payroll.setGeneratedAt(LocalDateTime.now());
        payroll.setRemarks("Auto-generated payroll for " + month + ". Absent days: " + absentDays);

        // Generate payroll ID
        payroll.setPayrollId("PAY" + month + "-" + employee.getEmployeeId());

        return payroll;
    }

    // Simple TDS calculation (simplified)
    private double calculateTDS(double grossSalary) {
        double annualSalary = grossSalary * 12;
        if (annualSalary <= 250000)
            return 0;
        else if (annualSalary <= 500000)
            return (annualSalary - 250000) * 0.05 / 12;
        else if (annualSalary <= 1000000)
            return (12500 + (annualSalary - 500000) * 0.20) / 12;
        else
            return (112500 + (annualSalary - 1000000) * 0.30) / 12;
    }

    // Create a single payroll record
    public Payroll createPayroll(Payroll payroll) {
        if (payroll.getPayrollId() == null) {
            payroll.setPayrollId("PAY" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        payroll.setGeneratedAt(LocalDateTime.now());
        payroll.setGeneratedBy("MANUAL");

        // Recalculate totals if needed
        if (payroll.getTotalEarnings() == null) {
            payroll.setTotalEarnings(calculateTotalEarnings(payroll));
        }
        if (payroll.getTotalDeductions() == null) {
            payroll.setTotalDeductions(calculateTotalDeductions(payroll));
        }
        if (payroll.getNetSalary() == null) {
            payroll.setNetSalary(Math.max(0.0, payroll.getTotalEarnings() - payroll.getTotalDeductions()));
        }

        return payrollRepository.save(payroll);
    }

    // Update an existing payroll
    public Payroll updatePayroll(Long id, Payroll payrollDetails) {
        return payrollRepository.findById(id)
                .map(payroll -> {
                    // Update basic information
                    payroll.setBasicSalary(payrollDetails.getBasicSalary());
                    payroll.setHra(payrollDetails.getHra());
                    payroll.setSpecialAllowance(payrollDetails.getSpecialAllowance());
                    payroll.setBonus(payrollDetails.getBonus());
                    payroll.setOvertimePay(payrollDetails.getOvertimePay());
                    payroll.setIncentives(payrollDetails.getIncentives());
                    payroll.setOtherAllowances(payrollDetails.getOtherAllowances());

                    payroll.setPfDeduction(payrollDetails.getPfDeduction());
                    payroll.setEsiDeduction(payrollDetails.getEsiDeduction());
                    payroll.setTds(payrollDetails.getTds());
                    payroll.setProfessionalTax(payrollDetails.getProfessionalTax());
                    payroll.setLoanDeduction(payrollDetails.getLoanDeduction());
                    payroll.setOtherDeductions(payrollDetails.getOtherDeductions());

                    // Recalculate totals
                    payroll.setTotalEarnings(calculateTotalEarnings(payroll));
                    payroll.setTotalDeductions(calculateTotalDeductions(payroll));
                    payroll.setNetSalary(Math.max(0.0, payroll.getTotalEarnings() - payroll.getTotalDeductions()));

                    payroll.setPayrollStatus(payrollDetails.getPayrollStatus());
                    payroll.setPaymentMode(payrollDetails.getPaymentMode());
                    payroll.setTransactionId(payrollDetails.getTransactionId());
                    payroll.setRemarks(payrollDetails.getRemarks());

                    if ("PAID".equals(payrollDetails.getPayrollStatus())) {
                        payroll.setPaidAt(LocalDateTime.now());
                    }

                    return payrollRepository.save(payroll);
                })
                .orElseThrow(() -> new RuntimeException("Payroll not found with id: " + id));
    }

    // Update payroll status
    public Payroll updatePayrollStatus(Long id, String status) {
        return payrollRepository.findById(id)
                .map(payroll -> {
                    payroll.setPayrollStatus(status);
                    if ("PAID".equals(status)) {
                        payroll.setPaidAt(LocalDateTime.now());
                    }
                    return payrollRepository.save(payroll);
                })
                .orElseThrow(() -> new RuntimeException("Payroll not found with id: " + id));
    }

    // Get all payrolls for a specific employee
    public List<Payroll> getEmployeePayrolls(String employeeId) {
        return payrollRepository.findByEmployeeId(employeeId);
    }

    // Generate payslip for a specific payroll
    public Map<String, Object> generatePayslip(Long id) {
        return payrollRepository.findById(id)
                .map(payroll -> {
                    Map<String, Object> payslip = new HashMap<>();

                    // Get employee details
                    Employee employee = employeeRepository.findByEmployeeId(payroll.getEmployeeId())
                            .orElseThrow(() -> new RuntimeException("Employee not found"));

                    // Company information
                    payslip.put("companyName", "Employee Management System");
                    payslip.put("companyAddress", "123 Business Street, City, Country");
                    payslip.put("companyLogo", "/logos/company-logo.png");

                    // Employee information
                    payslip.put("employeeId", employee.getEmployeeId());
                    payslip.put("employeeName", employee.getFirstName() + " " + employee.getLastName());
                    payslip.put("employeeDepartment", employee.getDepartment());
                    payslip.put("employeeDesignation", employee.getJobTitle());
                    payslip.put("employeeBankAccount", employee.getBankAccountNumber());
                    payslip.put("employeeBankName", employee.getBankName());

                    // Payroll information
                    payslip.put("payrollId", payroll.getPayrollId());
                    payslip.put("payMonth", payroll.getPayMonth().toString());
                    payslip.put("paymentDate", payroll.getPaymentDate());
                    payslip.put("payPeriod", payroll.getPayPeriod());
                    payslip.put("paymentMode", payroll.getPaymentMode());
                    payslip.put("transactionId", payroll.getTransactionId());

                    // Earnings breakdown
                    Map<String, Double> earnings = new LinkedHashMap<>();
                    earnings.put("Basic Salary", payroll.getBasicSalary());
                    earnings.put("House Rent Allowance", payroll.getHra());
                    earnings.put("Special Allowance", payroll.getSpecialAllowance());
                    earnings.put("Bonus", payroll.getBonus());
                    earnings.put("Overtime Pay", payroll.getOvertimePay());
                    earnings.put("Incentives", payroll.getIncentives());
                    earnings.put("Other Allowances", payroll.getOtherAllowances());
                    payslip.put("earnings", earnings);
                    payslip.put("totalEarnings", payroll.getTotalEarnings());

                    // Deductions breakdown
                    Map<String, Double> deductions = new LinkedHashMap<>();
                    deductions.put("Provident Fund", payroll.getPfDeduction());
                    deductions.put("ESI Contribution", payroll.getEsiDeduction());
                    deductions.put("Income Tax (TDS)", payroll.getTds());
                    deductions.put("Professional Tax", payroll.getProfessionalTax());
                    deductions.put("Loan Deduction", payroll.getLoanDeduction());
                    deductions.put("Other Deductions", payroll.getOtherDeductions());
                    payslip.put("deductions", deductions);
                    payslip.put("totalDeductions", payroll.getTotalDeductions());

                    // Final amounts
                    payslip.put("grossSalary", payroll.getGrossSalary());
                    payslip.put("netSalary", payroll.getNetSalary());
                    payslip.put("netSalaryInWords", convertToWords(payroll.getNetSalary()));

                    // Attendance summary
                    Map<String, Object> attendance = new HashMap<>();
                    attendance.put("totalWorkingDays", payroll.getTotalWorkingDays());
                    attendance.put("presentDays", payroll.getPresentDays());
                    attendance.put("absentDays", payroll.getAbsentDays());
                    attendance.put("leaveDays", payroll.getLeaveDays());
                    attendance.put("lateDays", payroll.getLateDays());
                    attendance.put("overtimeDays", payroll.getOvertimeDays());
                    payslip.put("attendanceSummary", attendance);

                    // Status and dates
                    payslip.put("payrollStatus", payroll.getPayrollStatus());
                    payslip.put("generatedAt", payroll.getGeneratedAt());
                    payslip.put("paidAt", payroll.getPaidAt());
                    payslip.put("remarks", payroll.getRemarks());

                    // QR Code for verification (placeholder)
                    payslip.put("verificationQR", "PAYROLL_" + payroll.getPayrollId());

                    return payslip;
                })
                .orElseThrow(() -> new RuntimeException("Payroll not found with id: " + id));
    }

    // Get payroll summary for a specific month
    public Map<String, Object> getPayrollSummary(YearMonth month) {
        Map<String, Object> summary = new HashMap<>();

        List<Payroll> payrolls = payrollRepository.findByPayMonth(month);

        // Basic statistics
        summary.put("month", month.toString());
        summary.put("totalPayrolls", payrolls.size());
        summary.put("totalEmployees", payrolls.size());

        // Amount statistics
        double totalGrossSalary = payrolls.stream()
                .mapToDouble(Payroll::getGrossSalary)
                .sum();
        double totalNetSalary = payrolls.stream()
                .mapToDouble(Payroll::getNetSalary)
                .sum();
        double totalDeductions = payrolls.stream()
                .mapToDouble(Payroll::getTotalDeductions)
                .sum();

        summary.put("totalGrossSalary", totalGrossSalary);
        summary.put("totalNetSalary", totalNetSalary);
        summary.put("totalDeductions", totalDeductions);
        summary.put("averageSalary", payrolls.isEmpty() ? 0 : totalNetSalary / payrolls.size());

        // Status distribution
        Map<String, Long> statusDistribution = new HashMap<>();
        payrolls.forEach(p -> {
            String status = p.getPayrollStatus();
            statusDistribution.put(status, statusDistribution.getOrDefault(status, 0L) + 1);
        });
        summary.put("statusDistribution", statusDistribution);

        // Department-wise breakdown
        Map<String, Map<String, Object>> departmentBreakdown = new HashMap<>();
        payrolls.forEach(payroll -> {
            Employee employee = employeeRepository.findByEmployeeId(payroll.getEmployeeId()).orElse(null);
            if (employee != null && employee.getDepartment() != null) {
                String dept = employee.getDepartment();
                departmentBreakdown.putIfAbsent(dept, new HashMap<>());

                Map<String, Object> deptStats = departmentBreakdown.get(dept);
                deptStats.put("employeeCount", (Long) deptStats.getOrDefault("employeeCount", 0L) + 1);
                deptStats.put("totalSalary",
                        (Double) deptStats.getOrDefault("totalSalary", 0.0) + payroll.getNetSalary());
                deptStats.put("averageSalary",
                        ((Double) deptStats.getOrDefault("totalSalary", 0.0)) /
                                ((Long) deptStats.getOrDefault("employeeCount", 1L)));
            }
        });
        summary.put("departmentBreakdown", departmentBreakdown);

        // Payment method distribution
        Map<String, Long> paymentMethodDistribution = new HashMap<>();
        payrolls.forEach(p -> {
            String method = p.getPaymentMode() != null ? p.getPaymentMode() : "UNKNOWN";
            paymentMethodDistribution.put(method, paymentMethodDistribution.getOrDefault(method, 0L) + 1);
        });
        summary.put("paymentMethodDistribution", paymentMethodDistribution);

        // Top 5 highest paid employees
        List<Map<String, Object>> topEarners = payrolls.stream()
                .sorted((p1, p2) -> Double.compare(p2.getNetSalary(), p1.getNetSalary()))
                .limit(5)
                .map(p -> {
                    Map<String, Object> earner = new HashMap<>();
                    Employee emp = employeeRepository.findByEmployeeId(p.getEmployeeId()).orElse(null);
                    earner.put("employeeId", p.getEmployeeId());
                    earner.put("employeeName", emp != null ? emp.getFirstName() + " " + emp.getLastName() : "Unknown");
                    earner.put("department", emp != null ? emp.getDepartment() : "Unknown");
                    earner.put("netSalary", p.getNetSalary());
                    return earner;
                })
                .toList();
        summary.put("topEarners", topEarners);

        return summary;
    }

    // Helper methods
    private double calculateTotalEarnings(Payroll payroll) {
        return (payroll.getBasicSalary() != null ? payroll.getBasicSalary() : 0) +
                (payroll.getHra() != null ? payroll.getHra() : 0) +
                (payroll.getSpecialAllowance() != null ? payroll.getSpecialAllowance() : 0) +
                (payroll.getBonus() != null ? payroll.getBonus() : 0) +
                (payroll.getOvertimePay() != null ? payroll.getOvertimePay() : 0) +
                (payroll.getIncentives() != null ? payroll.getIncentives() : 0) +
                (payroll.getOtherAllowances() != null ? payroll.getOtherAllowances() : 0);
    }

    private double calculateTotalDeductions(Payroll payroll) {
        return (payroll.getPfDeduction() != null ? payroll.getPfDeduction() : 0) +
                (payroll.getEsiDeduction() != null ? payroll.getEsiDeduction() : 0) +
                (payroll.getTds() != null ? payroll.getTds() : 0) +
                (payroll.getProfessionalTax() != null ? payroll.getProfessionalTax() : 0) +
                (payroll.getLoanDeduction() != null ? payroll.getLoanDeduction() : 0) +
                (payroll.getOtherDeductions() != null ? payroll.getOtherDeductions() : 0);
    }

    // Helper: Convert number to words (simplified)
    private String convertToWords(double number) {
        // Simplified version - in production, use a proper library
        return String.format("%.2f", number) + " Only";
    }
}