package com.employeemanagement.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.Event;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.EventRepository;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public List<Event> getEventsByDateRange(LocalDate start, LocalDate end) {
        return eventRepository.findByEventDateBetween(start, end);
    }

    public Event createEvent(Event event) {
        Event savedEvent = eventRepository.save(event);

        // Send notification to all active employees
        try {
            List<Employee> allEmployees = employeeRepository.findAll();
            String link = "/dashboard"; // Events are shown on dashboard calendar

            for (Employee employee : allEmployees) {
                if (employee.getId() != null && "ACTIVE".equals(employee.getStatus())) {
                    notificationService.createNotification(
                            "New Event: " + savedEvent.getTitle(),
                            "A new event has been scheduled for " + savedEvent.getEventDate(),
                            "info",
                            employee.getId(),
                            link);
                }
            }
            System.out.println("Notifications sent for event: " + savedEvent.getTitle());
        } catch (Exception e) {
            System.err.println("Failed to send event notifications: " + e.getMessage());
            e.printStackTrace();
        }

        return savedEvent;
    }

    public void deleteEvent(Long id) {
        eventRepository.deleteById(id);
    }
}
