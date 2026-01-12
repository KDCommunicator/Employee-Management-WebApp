package com.employeemanagement.config;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.employeemanagement.security.model.User;
import com.employeemanagement.security.repository.UserRepository;

import lombok.extern.slf4j.Slf4j;

@Component
@Slf4j
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private com.employeemanagement.repository.EmployeeRepository employeeRepository;

    @Override
    public void run(String... args) throws Exception {
        // Check if admin user exists
        if (!userRepository.existsByEmail("admin@company.com")) {
            User admin = new User();
            admin.setEmail("admin@company.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setFirstName("Admin");
            admin.setLastName("User");
            admin.setRole("ADMIN");
            admin.setDepartment("IT");
            admin.setIsActive(true);
            admin.setCreatedAt(LocalDateTime.now());
            admin.setUpdatedAt(LocalDateTime.now());
            admin.setEmployeeId("ADM001");

            userRepository.save(admin);
            log.info("Default admin user created: admin@company.com / admin123");

            // Create corresponding Employee record
            if (!employeeRepository.findByEmployeeId("ADM001").isPresent()) {
                com.employeemanagement.model.Employee emp = new com.employeemanagement.model.Employee();
                emp.setEmployeeId("ADM001");
                emp.setFirstName("Admin");
                emp.setLastName("User");
                emp.setEmail("admin@company.com");
                emp.setDepartment("IT");
                emp.setJobTitle("System Administrator");
                emp.setStatus("ACTIVE");
                emp.setHireDate(java.time.LocalDate.now());
                emp.setCreatedAt(LocalDateTime.now());
                emp.setUpdatedAt(LocalDateTime.now());
                employeeRepository.save(emp);
                log.info("Corresponding employee record created for admin.");
            }
        }

        // Check if manager user exists
        if (!userRepository.existsByEmail("manager@company.com")) {
            User manager = new User();
            manager.setEmail("manager@company.com");
            manager.setPassword(passwordEncoder.encode("manager123"));
            manager.setFirstName("Manager");
            manager.setLastName("User");
            manager.setRole("MANAGER");
            manager.setDepartment("HR");
            manager.setIsActive(true);
            manager.setCreatedAt(LocalDateTime.now());
            manager.setUpdatedAt(LocalDateTime.now());
            manager.setEmployeeId("MGR001");

            userRepository.save(manager);
            log.info("Default manager user created: manager@company.com / manager123");

            // Create corresponding Employee record
            if (!employeeRepository.findByEmployeeId("MGR001").isPresent()) {
                com.employeemanagement.model.Employee emp = new com.employeemanagement.model.Employee();
                emp.setEmployeeId("MGR001");
                emp.setFirstName("Manager");
                emp.setLastName("User");
                emp.setEmail("manager@company.com");
                emp.setDepartment("HR");
                emp.setJobTitle("HR Manager");
                emp.setStatus("ACTIVE");
                emp.setHireDate(java.time.LocalDate.now());
                emp.setCreatedAt(LocalDateTime.now());
                emp.setUpdatedAt(LocalDateTime.now());
                employeeRepository.save(emp);
                log.info("Corresponding employee record created for manager.");
            }
        } else {
            // Ensure existing admin/manager have employee records
            userRepository.findByEmail("admin@company.com").ifPresent(admin -> {
                if (admin.getEmployeeId() == null) {
                    admin.setEmployeeId("ADM001");
                    userRepository.save(admin);
                }
            });
            userRepository.findByEmail("manager@company.com").ifPresent(mgr -> {
                if (mgr.getEmployeeId() == null) {
                    mgr.setEmployeeId("MGR001");
                    userRepository.save(mgr);
                }
            });
        }

        // Sync employees to users
        // This ensures existing employees have login accounts
        java.util.List<com.employeemanagement.model.Employee> employees = employeeRepository.findAll();
        for (com.employeemanagement.model.Employee emp : employees) {
            if (!userRepository.existsByEmail(emp.getEmail())) {
                User user = new User();
                user.setEmail(emp.getEmail());
                // Default password for auto-synced users
                user.setPassword(passwordEncoder.encode("password123"));
                user.setFirstName(emp.getFirstName());
                user.setLastName(emp.getLastName());
                user.setRole("EMPLOYEE");
                user.setDepartment(emp.getDepartment());
                user.setIsActive(true);
                user.setEmployeeId(emp.getEmployeeId());
                user.setCreatedAt(LocalDateTime.now());
                user.setUpdatedAt(LocalDateTime.now());

                userRepository.save(user);
                log.info("Created user account for existing employee: {} / password123", emp.getEmail());
            }
        }

        // Sync users to employees
        // This ensures all login accounts have employee records
        java.util.List<User> users = userRepository.findAll();
        for (User u : users) {
            String eid = u.getEmployeeId();
            if (eid == null || eid.isEmpty())
                continue;

            // Check if ANY employee exists with this ID to avoid NonUniqueResultException
            boolean employeeExists = false;
            try {
                employeeExists = employeeRepository.findByEmployeeId(eid).isPresent();
            } catch (Exception e) {
                // If duplicates exist, we act as if it exists
                employeeExists = true;
            }

            if (!employeeExists) {
                com.employeemanagement.model.Employee emp = new com.employeemanagement.model.Employee();
                emp.setEmployeeId(eid);
                emp.setFirstName(u.getFirstName() != null ? u.getFirstName() : "User");
                emp.setLastName(u.getLastName() != null ? u.getLastName() : "New");
                emp.setEmail(u.getEmail());
                emp.setDepartment(u.getDepartment() != null ? u.getDepartment() : "General");
                emp.setJobTitle("Staff");
                emp.setStatus("ACTIVE");
                emp.setHireDate(java.time.LocalDate.now());
                emp.setCreatedAt(LocalDateTime.now());
                emp.setUpdatedAt(LocalDateTime.now());
                employeeRepository.save(emp);
                log.info("Auto-created missing employee record for user: {}", u.getEmail());
            }
        }
    }
}
