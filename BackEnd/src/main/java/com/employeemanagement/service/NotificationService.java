package com.employeemanagement.service;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.employeemanagement.model.Employee;
import com.employeemanagement.model.Notification;
import com.employeemanagement.repository.EmployeeRepository;
import com.employeemanagement.repository.NotificationRepository;
import com.employeemanagement.security.model.User;
import com.employeemanagement.security.repository.UserRepository;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<Notification> getUserNotifications(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getEmployeeId() == null) {
            return Collections.emptyList();
        }

        Employee employee = employeeRepository.findByEmployeeId(user.getEmployeeId())
                .orElse(null);

        if (employee == null) {
            return Collections.emptyList();
        }

        return notificationRepository.findByEmployeeIdOrderByCreatedAtDesc(employee.getId());
    }

    public long getUnreadCount(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getEmployeeId() == null) {
            return 0;
        }

        Employee employee = employeeRepository.findByEmployeeId(user.getEmployeeId())
                .orElse(null);

        if (employee == null || employee.getId() == null) {
            return 0;
        }

        return notificationRepository.countByEmployeeIdAndIsReadFalse(employee.getId());
    }

    @Transactional
    public Notification markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        notification.setIsRead(true);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(String email) {
        List<Notification> notifications = getUserNotifications(email);
        notifications.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(notifications);
    }

    @Transactional
    public Notification createNotification(String title, String message, String type, Long employeePkId) {
        return createNotification(title, message, type, employeePkId, null);
    }

    @Transactional
    public Notification createNotification(String title, String message, String type, Long employeePkId, String link) {
        Notification notification = new Notification();
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setType(type);
        notification.setEmployeeId(employeePkId);
        notification.setLink(link);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setIsRead(false);
        return notificationRepository.save(notification);
    }

    @Transactional
    public void deleteNotification(Long id) {
        notificationRepository.deleteById(id);
    }

    public List<Notification> getAllNotifications() {
        return notificationRepository.findAll();
    }
}
