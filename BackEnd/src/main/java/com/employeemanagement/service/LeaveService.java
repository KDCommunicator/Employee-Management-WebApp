package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.Leave;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.LeaveRepository;
import com.employeemanagement.security.model.User;
import com.employeemanagement.security.repository.UserRepository;

@Service
public class LeaveService {

    @Autowired
    private LeaveRepository leaveRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Leave> getAllLeaves() {
        return leaveRepository.findAll();
    }

    public Optional<Leave> getLeaveById(Long id) {
        return leaveRepository.findById(id);
    }

    public Leave createLeave(Leave leave) {
        // Calculate days if not provided
        if (leave.getDays() == null && leave.getStartDate() != null && leave.getEndDate() != null) {
            long daysBetween = ChronoUnit.DAYS.between(leave.getStartDate(), leave.getEndDate()) + 1;
            leave.setDays((int) daysBetween);
        }

        // Check for overlapping leaves
        List<Leave> overlapping = leaveRepository.findOverlappingLeaves(
                leave.getEmployeeId(),
                leave.getStartDate(),
                leave.getEndDate());

        if (!overlapping.isEmpty()) {
            throw new RuntimeException("Leave request overlaps with existing leave for this employee");
        }

        Leave savedLeave = leaveRepository.save(leave);

        // Send notification to admin
        sendLeaveRequestNotification(savedLeave);

        return savedLeave;
    }

    public Leave updateLeave(Long id, Leave leaveDetails) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found with id: " + id));

        if (leaveDetails.getLeaveType() != null) {
            leave.setLeaveType(leaveDetails.getLeaveType());
        }
        if (leaveDetails.getStartDate() != null) {
            leave.setStartDate(leaveDetails.getStartDate());
        }
        if (leaveDetails.getEndDate() != null) {
            leave.setEndDate(leaveDetails.getEndDate());
        }
        if (leaveDetails.getReason() != null) {
            leave.setReason(leaveDetails.getReason());
        }
        if (leaveDetails.getStatus() != null) {
            leave.setStatus(leaveDetails.getStatus());
        }

        // Recalculate days
        if (leave.getStartDate() != null && leave.getEndDate() != null) {
            long daysBetween = ChronoUnit.DAYS.between(leave.getStartDate(), leave.getEndDate()) + 1;
            leave.setDays((int) daysBetween);
        }

        return leaveRepository.save(leave);
    }

    public void deleteLeave(Long id) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found with id: " + id));
        leaveRepository.delete(leave);
    }

    public Leave approveLeave(Long id, String approvedBy) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found with id: " + id));

        leave.setStatus("APPROVED");
        leave.setApprovedBy(approvedBy);
        leave.setApprovedOn(LocalDate.now());

        return leaveRepository.save(leave);
    }

    public Leave rejectLeave(Long id, String rejectionReason) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found with id: " + id));

        leave.setStatus("REJECTED");
        leave.setRejectionReason(rejectionReason);

        return leaveRepository.save(leave);
    }

    public List<Leave> getEmployeeLeaves(String employeeId) {
        return leaveRepository.findByEmployeeId(employeeId);
    }

    public List<Leave> getPendingLeaves() {
        return leaveRepository.findPendingLeaves();
    }

    public Map<String, Object> getLeaveStats() {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalRequests", leaveRepository.count());
        stats.put("pending", leaveRepository.countByStatus("PENDING"));
        stats.put("approved", leaveRepository.countByStatus("APPROVED"));
        stats.put("rejected", leaveRepository.countByStatus("REJECTED"));

        return stats;
    }

    public Map<String, Integer> getLeaveBalance(String employeeId) {
        // This is a simplified version - in a real system, you'd track leave balances
        Map<String, Integer> balance = new HashMap<>();

        List<Leave> approvedLeaves = leaveRepository.findApprovedLeavesByEmployee(employeeId);

        int sickLeaveTaken = 0;
        int annualLeaveTaken = 0;
        int casualLeaveTaken = 0;

        for (Leave leave : approvedLeaves) {
            int days = leave.getDays() != null ? leave.getDays() : 0;
            switch (leave.getLeaveType()) {
                case "SICK":
                    sickLeaveTaken += days;
                    break;
                case "ANNUAL":
                    annualLeaveTaken += days;
                    break;
                case "CASUAL":
                    casualLeaveTaken += days;
                    break;
            }
        }

        balance.put("sickLeaveBalance", 12 - sickLeaveTaken);
        balance.put("annualLeaveBalance", 20 - annualLeaveTaken);
        balance.put("casualLeaveBalance", 6 - casualLeaveTaken);
        balance.put("sickLeaveTaken", sickLeaveTaken);
        balance.put("annualLeaveTaken", annualLeaveTaken);
        balance.put("casualLeaveTaken", casualLeaveTaken);

        return balance;
    }

    private void sendLeaveRequestNotification(Leave leave) {
        try {
            String leaveLink = "/attendance/leave/" + leave.getId();
            Optional<Employee> leaveEmployee = employeeRepository.findByEmployeeId(leave.getEmployeeId());
            String employeeName = leaveEmployee.map(e -> e.getFirstName() + " " + e.getLastName())
                    .orElse("An employee");

            // Notify all admins
            List<User> admins = userRepository.findByRole("ADMIN");
            for (User admin : admins) {
                Optional<Employee> adminEmployee = employeeRepository.findByEmployeeId(admin.getEmployeeId());
                if (adminEmployee.isPresent() && adminEmployee.get().getId() != null) {
                    notificationService.createNotification(
                            "New Leave Request",
                            employeeName + " requested " + leave.getLeaveType() + " leave from " +
                                    leave.getStartDate() + " to " + leave.getEndDate(),
                            "info",
                            adminEmployee.get().getId(),
                            leaveLink);
                }
            }
            System.out.println("Sent leave request notification to admin for: " + employeeName);
        } catch (Exception e) {
            System.err.println("Failed to send leave request notification: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
