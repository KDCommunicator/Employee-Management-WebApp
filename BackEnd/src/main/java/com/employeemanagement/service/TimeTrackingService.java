package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.TimeTracking;
import com.employeemanagement.repository.TimeTrackingRepository;

@Service
public class TimeTrackingService {

    @Autowired
    private TimeTrackingRepository timeTrackingRepository;

    public List<TimeTracking> getAllTimeEntries() {
        return timeTrackingRepository.findAll();
    }

    public List<TimeTracking> getEmployeeTimeEntries(String employeeId) {
        return timeTrackingRepository.findByEmployeeId(employeeId);
    }

    public List<TimeTracking> getEmployeeTimeEntriesByDateRange(String employeeId, LocalDate startDate,
            LocalDate endDate) {
        return timeTrackingRepository.findByEmployeeIdAndDateBetween(employeeId, startDate, endDate);
    }

    public Optional<TimeTracking> getTimeEntryById(Long id) {
        return timeTrackingRepository.findById(id);
    }

    public TimeTracking createTimeEntry(TimeTracking timeEntry) {
        if (timeEntry.getCreatedAt() == null) {
            timeEntry.setCreatedAt(LocalDateTime.now());
        }
        timeEntry.setUpdatedAt(LocalDateTime.now());
        return timeTrackingRepository.save(timeEntry);
    }

    public TimeTracking updateTimeEntry(Long id, TimeTracking entryDetails) {
        return timeTrackingRepository.findById(id)
                .map(entry -> {
                    if (entryDetails.getDate() != null)
                        entry.setDate(entryDetails.getDate());
                    if (entryDetails.getStartTime() != null)
                        entry.setStartTime(entryDetails.getStartTime());
                    if (entryDetails.getEndTime() != null)
                        entry.setEndTime(entryDetails.getEndTime());
                    if (entryDetails.getActivityType() != null)
                        entry.setActivityType(entryDetails.getActivityType());
                    if (entryDetails.getDescription() != null)
                        entry.setDescription(entryDetails.getDescription());
                    if (entryDetails.getProjectId() != null)
                        entry.setProjectId(entryDetails.getProjectId());
                    if (entryDetails.getTaskId() != null)
                        entry.setTaskId(entryDetails.getTaskId());
                    if (entryDetails.getBillable() != null)
                        entry.setBillable(entryDetails.getBillable());
                    if (entryDetails.getBillingRate() != null)
                        entry.setBillingRate(entryDetails.getBillingRate());
                    if (entryDetails.getTags() != null)
                        entry.setTags(entryDetails.getTags());
                    if (entryDetails.getStatus() != null)
                        entry.setStatus(entryDetails.getStatus());

                    entry.setUpdatedAt(LocalDateTime.now());
                    return timeTrackingRepository.save(entry);
                })
                .orElseThrow(() -> new RuntimeException("Time entry not found with id: " + id));
    }

    public void deleteTimeEntry(Long id) {
        timeTrackingRepository.deleteById(id);
    }

    public List<TimeTracking> getActiveEntries(String employeeId) {
        return timeTrackingRepository.findActiveTimeEntries(employeeId, LocalDate.now());
    }

    public Long getTotalDuration(String employeeId, LocalDate startDate, LocalDate endDate) {
        return timeTrackingRepository.sumDurationByEmployeeAndDateRange(employeeId, startDate, endDate);
    }
}
