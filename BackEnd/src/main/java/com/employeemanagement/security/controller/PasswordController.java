package com.employeemanagement.security.controller;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.security.model.User;
import com.employeemanagement.security.repository.UserRepository;

@RestController
@RequestMapping("/api/auth/password")
@CrossOrigin(origins = { "http://localhost:3000", "http://localhost:3030", "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175", "http://localhost:5176" }, allowCredentials = "true")
public class PasswordController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/change")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestBody Map<String, String> request,
            @RequestHeader("Authorization") String authHeader) {

        String currentPassword = request.get("currentPassword");
        String newPassword = request.get("newPassword");

        // Extract email from JWT token
        String email = extractEmailFromToken(authHeader);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify current password
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        // Update password
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordChangedAt(LocalDateTime.now());
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }

    @PostMapping("/reset-request")
    public ResponseEntity<Map<String, String>> requestPasswordReset(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        // Check if user exists
        userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // In production: Send reset email with token
        // For now, just return success
        return ResponseEntity.ok(Map.of(
                "message", "Password reset instructions sent to your email",
                "resetToken", "dummy-reset-token" // Replace with actual token generation
        ));
    }

    @PostMapping("/reset")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody Map<String, String> request) {
        String resetToken = request.get("resetToken");
        String newPassword = request.get("newPassword");

        // In production: Validate reset token
        // For now, assume token is valid

        // Find user by token (you'd need a password reset token table)
        // User user = userRepository.findByResetToken(resetToken);

        // Update password
        // user.setPassword(passwordEncoder.encode(newPassword));
        // user.setResetToken(null);
        // userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password reset successful"));
    }

    private String extractEmailFromToken(String authHeader) {
        Object principal = org.springframework.security.core.context.SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
            return ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
        }
        return principal.toString();
    }
}