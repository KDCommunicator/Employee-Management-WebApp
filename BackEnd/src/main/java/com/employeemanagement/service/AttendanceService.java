package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Attendance;
import com.employeemanagement.repository.AttendanceRepository;

@Service
@lombok.extern.slf4j.Slf4j
public class AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    public Attendance recordAttendance(Attendance attendance) {
        attendance.setDate(LocalDate.now());

        // Calculate hours worked if check-in and check-out are present
        if (attendance.getCheckIn() != null && attendance.getCheckOut() != null) {
            long minutes = ChronoUnit.MINUTES.between(attendance.getCheckIn(), attendance.getCheckOut());
            attendance.setHoursWorked(minutes / 60.0);
        }

        return attendanceRepository.save(attendance);
    }

    public List<Attendance> getAttendanceByEmployee(String employeeId) {
        return attendanceRepository.findByEmployeeId(employeeId);
    }

    public List<Attendance> getAttendanceByEmployeeAndDateRange(
            String employeeId, LocalDate startDate, LocalDate endDate) {
        if (employeeId == null || employeeId.trim().isEmpty()) {
            return attendanceRepository.findByDateBetween(startDate, endDate);
        }
        return attendanceRepository.findByEmployeeIdAndDateBetween(employeeId, startDate, endDate);
    }

    public Map<String, Object> completeDay(String employeeId) {
        LocalDate today = LocalDate.now();
        List<Attendance> todaysRecords = getAttendanceByEmployeeAndDateRange(employeeId, today, today);

        // Ensure all sessions are closed (optional: we can auto-checkout running
        // sessions here if desired)
        // For now, assume "Complete Day" just returns the sum

        double totalHours = todaysRecords.stream()
                .filter(a -> a.getHoursWorked() != null)
                .mapToDouble(Attendance::getHoursWorked)
                .sum();

        Map<String, Object> result = new HashMap<>();
        result.put("employeeId", employeeId);
        result.put("date", today);
        result.put("totalHours", totalHours);
        result.put("status", "COMPLETED");
        result.put("recordCount", todaysRecords.size());

        return result;
    }

    public Map<String, Long> getDailyStats() {
        LocalDate today = LocalDate.now();
        long totalPresent = attendanceRepository.countByDate(today);
        long lateArrivals = attendanceRepository.countLateArrivals(today);
        long onTime = totalPresent - lateArrivals;

        log.debug("Daily Stats for {}", today);
        log.debug("Total Present (Unique): {}", totalPresent);
        log.debug("Late Arrivals: {}", lateArrivals);

        Map<String, Long> stats = new HashMap<>();
        stats.put("totalPresent", totalPresent);
        stats.put("lateArrivals", lateArrivals);
        stats.put("onTime", onTime);
        return stats;
    }

    public Map<String, Object> getAttendanceSummary(String employeeId, LocalDate startDate, LocalDate endDate) {
        List<Attendance> attendanceList = getAttendanceByEmployeeAndDateRange(employeeId, startDate, endDate);

        Map<String, Object> summary = new HashMap<>();
        summary.put("employeeId", employeeId);
        summary.put("startDate", startDate);
        summary.put("endDate", endDate);
        summary.put("totalDays", attendanceList.size());

        long presentDays = attendanceList.stream()
                .filter(a -> "PRESENT".equals(a.getStatus()))
                .count();
        long absentDays = attendanceList.stream()
                .filter(a -> "ABSENT".equals(a.getStatus()))
                .count();
        long lateDays = attendanceList.stream()
                .filter(a -> "LATE".equals(a.getStatus()))
                .count();

        summary.put("presentDays", presentDays);
        summary.put("absentDays", absentDays);
        summary.put("lateDays", lateDays);
        summary.put("attendanceRate", attendanceList.size() > 0 ? (presentDays * 100.0 / attendanceList.size()) : 0);
        summary.put("dailyRecords", attendanceList);

        return summary;
    }
}