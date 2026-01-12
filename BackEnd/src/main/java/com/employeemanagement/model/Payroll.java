package com.employeemanagement.model;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "payrolls")
public class Payroll {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "payroll_id", unique = true)
    private String payrollId;

    @Column(name = "employee_id", nullable = false)
    private String employeeId;

    @Column(name = "pay_period")
    private String payPeriod;

    @Column(name = "pay_month")
    private YearMonth payMonth;

    @Column(name = "payment_date")
    private LocalDate paymentDate;

    @Column(name = "basic_salary")
    private Double basicSalary;

    @Column(name = "hra")
    private Double hra;

    @Column(name = "special_allowance")
    private Double specialAllowance;

    @Column(name = "bonus")
    private Double bonus;

    @Column(name = "overtime_pay")
    private Double overtimePay;

    @Column(name = "incentives")
    private Double incentives;

    @Column(name = "other_allowances")
    private Double otherAllowances;

    @Column(name = "total_earnings")
    private Double totalEarnings;

    @Column(name = "pf_deduction")
    private Double pfDeduction;

    @Column(name = "esi_deduction")
    private Double esiDeduction;

    @Column(name = "tds")
    private Double tds;

    @Column(name = "professional_tax")
    private Double professionalTax;

    @Column(name = "loan_deduction")
    private Double loanDeduction;

    @Column(name = "other_deductions")
    private Double otherDeductions;

    @Column(name = "total_deductions")
    private Double totalDeductions;

    @Column(name = "gross_salary")
    private Double grossSalary;

    @Column(name = "net_salary")
    private Double netSalary;

    @Column(name = "total_working_days")
    private Integer totalWorkingDays;

    @Column(name = "present_days")
    private Integer presentDays;

    @Column(name = "absent_days")
    private Integer absentDays;

    @Column(name = "leave_days")
    private Integer leaveDays;

    @Column(name = "late_days")
    private Integer lateDays;

    @Column(name = "overtime_days")
    private Integer overtimeDays;

    @Column(name = "payroll_status")
    private String payrollStatus = "PENDING";

    @Column(name = "payment_mode")
    private String paymentMode;

    @Column(name = "transaction_id")
    private String transactionId;

    @Column(name = "generated_by")
    private String generatedBy;

    @Column(name = "generated_at")
    private LocalDateTime generatedAt = LocalDateTime.now();

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "remarks")
    private String remarks;

    // Getters
    public Long getId() {
        return id;
    }

    public String getPayrollId() {
        return payrollId;
    }

    public String getEmployeeId() {
        return employeeId;
    }

    public String getPayPeriod() {
        return payPeriod;
    }

    public YearMonth getPayMonth() {
        return payMonth;
    }

    public LocalDate getPaymentDate() {
        return paymentDate;
    }

    public Double getBasicSalary() {
        return basicSalary;
    }

    public Double getHra() {
        return hra;
    }

    public Double getSpecialAllowance() {
        return specialAllowance;
    }

    public Double getBonus() {
        return bonus;
    }

    public Double getOvertimePay() {
        return overtimePay;
    }

    public Double getIncentives() {
        return incentives;
    }

    public Double getOtherAllowances() {
        return otherAllowances;
    }

    public Double getTotalEarnings() {
        return totalEarnings;
    }

    public Double getPfDeduction() {
        return pfDeduction;
    }

    public Double getEsiDeduction() {
        return esiDeduction;
    }

    public Double getTds() {
        return tds;
    }

    public Double getProfessionalTax() {
        return professionalTax;
    }

    public Double getLoanDeduction() {
        return loanDeduction;
    }

    public Double getOtherDeductions() {
        return otherDeductions;
    }

    public Double getTotalDeductions() {
        return totalDeductions;
    }

    public Double getGrossSalary() {
        return grossSalary;
    }

    public Double getNetSalary() {
        return netSalary;
    }

    public Integer getTotalWorkingDays() {
        return totalWorkingDays;
    }

    public Integer getPresentDays() {
        return presentDays;
    }

    public Integer getAbsentDays() {
        return absentDays;
    }

    public Integer getLeaveDays() {
        return leaveDays;
    }

    public Integer getLateDays() {
        return lateDays;
    }

    public Integer getOvertimeDays() {
        return overtimeDays;
    }

    public String getPayrollStatus() {
        return payrollStatus;
    }

    public String getPaymentMode() {
        return paymentMode;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public String getGeneratedBy() {
        return generatedBy;
    }

    public LocalDateTime getGeneratedAt() {
        return generatedAt;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }

    public String getRemarks() {
        return remarks;
    }

    // Setters
    public void setId(Long id) {
        this.id = id;
    }

    public void setPayrollId(String payrollId) {
        this.payrollId = payrollId;
    }

    public void setEmployeeId(String employeeId) {
        this.employeeId = employeeId;
    }

    public void setPayPeriod(String payPeriod) {
        this.payPeriod = payPeriod;
    }

    public void setPayMonth(YearMonth payMonth) {
        this.payMonth = payMonth;
    }

    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }

    public void setBasicSalary(Double basicSalary) {
        this.basicSalary = basicSalary;
    }

    public void setHra(Double hra) {
        this.hra = hra;
    }

    public void setSpecialAllowance(Double specialAllowance) {
        this.specialAllowance = specialAllowance;
    }

    public void setBonus(Double bonus) {
        this.bonus = bonus;
    }

    public void setOvertimePay(Double overtimePay) {
        this.overtimePay = overtimePay;
    }

    public void setIncentives(Double incentives) {
        this.incentives = incentives;
    }

    public void setOtherAllowances(Double otherAllowances) {
        this.otherAllowances = otherAllowances;
    }

    public void setTotalEarnings(Double totalEarnings) {
        this.totalEarnings = totalEarnings;
    }

    public void setPfDeduction(Double pfDeduction) {
        this.pfDeduction = pfDeduction;
    }

    public void setEsiDeduction(Double esiDeduction) {
        this.esiDeduction = esiDeduction;
    }

    public void setTds(Double tds) {
        this.tds = tds;
    }

    public void setProfessionalTax(Double professionalTax) {
        this.professionalTax = professionalTax;
    }

    public void setLoanDeduction(Double loanDeduction) {
        this.loanDeduction = loanDeduction;
    }

    public void setOtherDeductions(Double otherDeductions) {
        this.otherDeductions = otherDeductions;
    }

    public void setTotalDeductions(Double totalDeductions) {
        this.totalDeductions = totalDeductions;
    }

    public void setGrossSalary(Double grossSalary) {
        this.grossSalary = grossSalary;
    }

    public void setNetSalary(Double netSalary) {
        this.netSalary = netSalary;
    }

    public void setTotalWorkingDays(Integer totalWorkingDays) {
        this.totalWorkingDays = totalWorkingDays;
    }

    public void setPresentDays(Integer presentDays) {
        this.presentDays = presentDays;
    }

    public void setAbsentDays(Integer absentDays) {
        this.absentDays = absentDays;
    }

    public void setLeaveDays(Integer leaveDays) {
        this.leaveDays = leaveDays;
    }

    public void setLateDays(Integer lateDays) {
        this.lateDays = lateDays;
    }

    public void setOvertimeDays(Integer overtimeDays) {
        this.overtimeDays = overtimeDays;
    }

    public void setPayrollStatus(String payrollStatus) {
        this.payrollStatus = payrollStatus;
    }

    public void setPaymentMode(String paymentMode) {
        this.paymentMode = paymentMode;
    }

    public void setTransactionId(String transactionId) {
        this.transactionId = transactionId;
    }

    public void setGeneratedBy(String generatedBy) {
        this.generatedBy = generatedBy;
    }

    public void setGeneratedAt(LocalDateTime generatedAt) {
        this.generatedAt = generatedAt;
    }

    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}