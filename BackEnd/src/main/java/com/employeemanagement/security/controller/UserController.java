package com.employeemanagement.security.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.security.model.User;
import com.employeemanagement.security.repository.UserRepository;

@RestController
@RequestMapping("/api/users")
@lombok.extern.slf4j.Slf4j
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private com.employeemanagement.repository.EmployeeRepository employeeRepository;

    @Autowired
    private com.employeemanagement.service.EmployeeService employeeService;

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        log.info("Fetching all system users");
        return ResponseEntity.ok(userRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody User userDetails) {
        return userRepository.findById(id).map(user -> {
            user.setFirstName(userDetails.getFirstName());
            user.setLastName(userDetails.getLastName());
            user.setRole(userDetails.getRole());
            user.setDepartment(userDetails.getDepartment());
            user.setIsActive(userDetails.getIsActive());

            User savedUser = userRepository.save(user);

            // Sync with employee if exists
            if (user.getEmployeeId() != null) {
                log.info("Syncing user changes to employee: {}", user.getEmployeeId());
                employeeService.getEmployeeByEmployeeId(user.getEmployeeId()).ifPresent(emp -> {
                    emp.setFirstName(user.getFirstName());
                    emp.setLastName(user.getLastName());
                    emp.setDepartment(user.getDepartment());
                    employeeRepository.save(emp);
                });
            }

            return ResponseEntity.ok(savedUser);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            String employeeId = user.getEmployeeId();
            userRepository.delete(user);

            // Optionally delete employee record too if requested,
            // but for now we'll just delete the user account.

            return ResponseEntity.noContent().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
