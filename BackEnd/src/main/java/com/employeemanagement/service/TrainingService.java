package com.employeemanagement.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.Training;
import com.employeemanagement.model.TrainingParticipant;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.TrainingParticipantRepository;
import com.employeemanagement.repository.TrainingRepository;

@Service
public class TrainingService {

    @Autowired
    private TrainingRepository trainingRepository;

    @Autowired
    private TrainingParticipantRepository participantRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Training> getAllTrainings() {
        List<Training> trainings = trainingRepository.findAll();
        trainings.forEach(this::updateDynamicStatus);
        return trainings;
    }

    public Optional<Training> getTrainingById(Long id) {
        return trainingRepository.findById(id)
                .map(training -> {
                    updateDynamicStatus(training);
                    return training;
                });
    }

    @Transactional
    public Training createTraining(Training training) {
        if (training.getTrainingId() == null) {
            training.setTrainingId("TRAIN" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }
        if (training.getStatus() == null || (!"CANCELLED".equals(training.getStatus()))) {
            updateDynamicStatus(training);
        }
        training.setCreatedAt(LocalDateTime.now());
        training.setUpdatedAt(LocalDateTime.now());

        Training savedTraining = trainingRepository.save(training);

        // Sync participants if provided
        if (training.getSelectedParticipantIds() != null) {
            syncParticipants(savedTraining.getId(), training.getSelectedParticipantIds());
        }

        // Notify all active employees about new training
        notifyEmployeesAboutTraining(savedTraining);

        return savedTraining;
    }

    private void notifyEmployeesAboutTraining(Training training) {
        try {
            List<Employee> allEmployees = employeeRepository.findAll();
            String link = "/training/" + training.getId();
            int notificationCount = 0;

            for (Employee employee : allEmployees) {
                if (employee.getId() != null && "ACTIVE".equals(employee.getStatus())) {
                    notificationService.createNotification(
                            "New Training Available",
                            "A new training program is available: " + training.getTitle(),
                            "info",
                            employee.getId(),
                            link);
                    notificationCount++;
                }
            }
            System.out.println("Sent " + notificationCount + " training notifications for: " + training.getTitle());
        } catch (Exception e) {
            System.err.println("Failed to send training notifications: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Transactional // Added @Transactional for updateTraining
    public Training updateTraining(Long id, Training trainingDetails) {
        return trainingRepository.findById(id)
                .map(training -> {
                    training.setTitle(trainingDetails.getTitle());
                    training.setDescription(trainingDetails.getDescription());
                    training.setTrainingType(trainingDetails.getTrainingType());
                    training.setCategory(trainingDetails.getCategory());
                    training.setStartDate(trainingDetails.getStartDate());
                    training.setEndDate(trainingDetails.getEndDate());
                    training.setDurationHours(trainingDetails.getDurationHours());
                    training.setLocation(trainingDetails.getLocation());
                    training.setMaxParticipants(trainingDetails.getMaxParticipants());
                    training.setCost(trainingDetails.getCost());
                    training.setBudgetApproved(trainingDetails.getBudgetApproved());
                    training.setTrainerName(trainingDetails.getTrainerName());
                    training.setTrainerEmail(trainingDetails.getTrainerEmail());
                    // Apply status from details, then update dynamically if not cancelled
                    if (!"CANCELLED".equals(trainingDetails.getStatus())) {
                        training.setStatus(trainingDetails.getStatus()); // Set status from details
                        updateDynamicStatus(training); // Then update dynamically based on dates
                    } else {
                        training.setStatus(trainingDetails.getStatus()); // If cancelled, just set it
                    }
                    training.setUpdatedAt(LocalDateTime.now());

                    Training saved = trainingRepository.save(training);

                    // Sync participants if provided
                    if (trainingDetails.getSelectedParticipantIds() != null) {
                        syncParticipants(id, trainingDetails.getSelectedParticipantIds());
                    }

                    return saved;
                })
                .orElseThrow(() -> new RuntimeException("Training not found with id: " + id));
    }

    private void syncParticipants(Long trainingId, List<String> employeeIds) {
        // Get current participants
        List<TrainingParticipant> current = participantRepository.findByTrainingId(trainingId);
        Set<String> currentIds = current.stream()
                .map(TrainingParticipant::getEmployeeId)
                .collect(Collectors.toSet());

        // Remove those not in the new list
        current.stream()
                .filter(p -> !employeeIds.contains(p.getEmployeeId()))
                .forEach(p -> participantRepository.delete(p));

        // Add new ones
        employeeIds.stream()
                .filter(empId -> !currentIds.contains(empId))
                .forEach(empId -> {
                    try {
                        registerParticipant(trainingId, empId);
                    } catch (Exception e) {
                        // Log and continue or handle error
                        System.err.println("Error registering participant " + empId + " for training " + trainingId
                                + ": " + e.getMessage());
                    }
                });

        // Update current count based on actual participants
        if (trainingId == null)
            return;
        Training training = trainingRepository.findById(trainingId).orElse(null);
        if (training != null) {
            long actualCount = participantRepository.countByTrainingId(trainingId);
            training.setCurrentParticipants((int) actualCount);
            trainingRepository.save(training);
        }
    }

    public void deleteTraining(Long id) {
        trainingRepository.deleteById(id);
    }

    @Transactional
    public TrainingParticipant registerParticipant(Long trainingId, String employeeId) {
        // Check if training exists and has capacity
        Training training = trainingRepository.findById(trainingId)
                .orElseThrow(() -> new RuntimeException("Training not found with ID: " + trainingId));

        updateDynamicStatus(training);

        if ("CANCELLED".equals(training.getStatus())) {
            throw new RuntimeException("Cannot register for a cancelled training program.");
        }

        if (!"UPCOMING".equals(training.getStatus())) {
            throw new RuntimeException("Enrollment is only allowed for upcoming training programs.");
        }

        if (training.getMaxParticipants() != null && training.getCurrentParticipants() != null &&
                training.getCurrentParticipants() >= training.getMaxParticipants()) {
            throw new RuntimeException("Training program is full. Capacity: " + training.getMaxParticipants());
        }

        // Check if employee exists
        Employee employee = employeeRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found with ID: " + employeeId));

        // Check if already registered
        List<TrainingParticipant> existing = participantRepository
                .findByTrainingIdAndEmployeeId(trainingId, employeeId);

        if (existing != null && !existing.isEmpty()) {
            throw new RuntimeException("Employee is already registered for this training program.");
        }

        // Create participant record
        TrainingParticipant participant = new TrainingParticipant();
        participant.setTrainingId(trainingId);
        participant.setEmployeeId(employeeId);
        participant.setEmployeeName(employee.getFirstName() + " " + employee.getLastName());
        participant.setDepartment(employee.getDepartment());
        participant.setJobTitle(employee.getJobTitle());
        participant.setRegistrationDate(LocalDate.now());
        participant.setAttendanceStatus("REGISTERED");
        participant.setCompletionStatus("NOT_STARTED");
        participant.setCertificateIssued(false);
        participant.setFeedbackSubmitted(false);
        participant.setCreatedAt(LocalDateTime.now());
        participant.setUpdatedAt(LocalDateTime.now());

        // Update training participant count
        int currentCount = training.getCurrentParticipants() != null ? training.getCurrentParticipants() : 0;
        training.setCurrentParticipants(currentCount + 1);
        trainingRepository.save(training);

        return participantRepository.save(participant);
    }

    @Transactional
    public TrainingParticipant updateParticipantStatus(Long participantId, String attendanceStatus,
            String completionStatus) {
        return participantRepository.findById(participantId)
                .map(participant -> {
                    if (attendanceStatus != null) {
                        participant.setAttendanceStatus(attendanceStatus);
                    }
                    if (completionStatus != null) {
                        participant.setCompletionStatus(completionStatus);

                        // If completed, check if certificate should be issued
                        if ("COMPLETED".equals(completionStatus) && !participant.getCertificateIssued()) {
                            participant.setCertificateIssued(true);
                            participant.setCertificatePath("/certificates/" + participant.getId() + ".pdf");
                        }
                    }
                    return participantRepository.save(participant);
                })
                .orElseThrow(() -> new RuntimeException("Participant not found"));
    }

    @Transactional
    public Training cancelTraining(Long id) {
        return trainingRepository.findById(id)
                .map(training -> {
                    training.setStatus("CANCELLED");
                    training.setUpdatedAt(LocalDateTime.now());
                    Training saved = trainingRepository.save(training);

                    // Notify participants
                    List<TrainingParticipant> participants = participantRepository.findByTrainingId(id);
                    for (TrainingParticipant p : participants) {
                        try {
                            Optional<Employee> emp = employeeRepository.findByEmployeeId(p.getEmployeeId());
                            emp.ifPresent(employee -> notificationService.createNotification(
                                    "Training Cancelled",
                                    "The training program '" + training.getTitle() + "' has been cancelled.",
                                    "warning",
                                    employee.getId(),
                                    "/training/" + training.getId()));
                        } catch (Exception e) {
                            System.err.println("Failed to notify participant of cancellation: " + e.getMessage());
                        }
                    }
                    return saved;
                })
                .orElseThrow(() -> new RuntimeException("Training not found"));
    }

    private void updateDynamicStatus(Training training) {
        if ("CANCELLED".equals(training.getStatus())) {
            return;
        }

        LocalDate now = LocalDate.now();
        String oldStatus = training.getStatus();
        String newStatus = oldStatus;

        if (training.getStartDate() != null && training.getEndDate() != null) {
            if (now.isBefore(training.getStartDate())) {
                newStatus = "UPCOMING";
            } else if (now.isAfter(training.getEndDate())) {
                newStatus = "COMPLETED";
            } else {
                newStatus = "ONGOING";
            }
        }

        if (!Objects.equals(oldStatus, newStatus)) {
            training.setStatus(newStatus);
            trainingRepository.save(training);
        }
    }

    public List<Training> getUpcomingTrainings() {
        return trainingRepository.findUpcomingTrainings();
    }

    public List<Training> getOngoingTrainings() {
        return trainingRepository.findOngoingTrainings();
    }

    public List<Training> getAvailableTrainings() {
        return trainingRepository.findAvailableTrainings();
    }

    public Map<String, Object> getTrainingAnalytics() {
        Map<String, Object> analytics = new HashMap<>();

        List<Training> trainings = trainingRepository.findAll();
        List<TrainingParticipant> participants = participantRepository.findAll();

        // Training statistics
        long totalTrainings = trainings.size();
        long completedTrainings = trainings.stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .count();
        long upcomingTrainings = trainings.stream()
                .filter(t -> "UPCOMING".equals(t.getStatus()))
                .count();
        long ongoingTrainings = trainings.stream()
                .filter(t -> "ONGOING".equals(t.getStatus()))
                .count();

        analytics.put("totalTrainings", totalTrainings);
        analytics.put("completedTrainings", completedTrainings);
        analytics.put("upcomingTrainings", upcomingTrainings);
        analytics.put("ongoingTrainings", ongoingTrainings);

        // Participation statistics
        long totalParticipants = participants.size();
        long completedParticipants = participants.stream()
                .filter(p -> "COMPLETED".equals(p.getCompletionStatus()))
                .count();
        long attendedParticipants = participants.stream()
                .filter(p -> "ATTENDED".equals(p.getAttendanceStatus()))
                .count();

        analytics.put("totalParticipants", totalParticipants);
        analytics.put("completedParticipants", completedParticipants);
        analytics.put("attendedParticipants", attendedParticipants);
        analytics.put("completionRate",
                totalParticipants > 0 ? (completedParticipants * 100.0 / totalParticipants) : 0);

        // Training type distribution
        Map<String, Long> typeDistribution = trainings.stream()
                .collect(Collectors.groupingBy(Training::getTrainingType, Collectors.counting()));
        analytics.put("typeDistribution", typeDistribution);

        // Cost analysis
        double totalCost = trainings.stream()
                .filter(t -> t.getCost() != null)
                .mapToDouble(Training::getCost)
                .sum();
        double avgCostPerTraining = trainings.stream()
                .filter(t -> t.getCost() != null)
                .mapToDouble(Training::getCost)
                .average()
                .orElse(0);

        analytics.put("totalCost", totalCost);
        analytics.put("avgCostPerTraining", avgCostPerTraining);

        // Top training by participants
        Map<String, Long> trainingPopularity = new HashMap<>();
        participants.stream()
                .collect(Collectors.groupingBy(TrainingParticipant::getTrainingId, Collectors.counting()))
                .forEach((trainingId, count) -> {
                    trainingRepository.findById(trainingId)
                            .ifPresent(training -> {
                                trainingPopularity.put(training.getTitle(), count);
                            });
                });

        analytics.put("trainingPopularity", trainingPopularity);

        return analytics;
    }

    public List<TrainingParticipant> getTrainingParticipants(Long trainingId) {
        return participantRepository.findByTrainingId(trainingId);
    }

    public void completeTraining(Long participantId) {
        if (participantId == null)
            throw new IllegalArgumentException("Participant ID cannot be null");
        updateParticipantStatus(participantId, null, "COMPLETED");
    }

    public List<Training> getEmployeeTrainings(String employeeId) {
        List<TrainingParticipant> participants = participantRepository.findByEmployeeId(employeeId);
        return participants.stream()
                .map(p -> trainingRepository.findById(p.getTrainingId()).orElse(null))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());
    }

    public List<TrainingParticipant> getEmployeeCertifications(String employeeId) {
        return participantRepository.findByEmployeeId(employeeId).stream()
                .filter(p -> p.getCertificateIssued() != null && p.getCertificateIssued())
                .collect(Collectors.toList());
    }
}