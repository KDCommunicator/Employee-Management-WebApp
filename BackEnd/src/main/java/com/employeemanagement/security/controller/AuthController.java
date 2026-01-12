package com.employeemanagement.security.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.employeemanagement.security.config.JwtService;
import com.employeemanagement.security.model.LoginRequest;
import com.employeemanagement.security.model.User;
import com.employeemanagement.security.repository.UserRepository;
import com.employeemanagement.security.service.CustomUserDetailsService;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = { "http://localhost:3000", "http://localhost:3030", "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175", "http://localhost:5176" }, allowCredentials = "true")
@Slf4j
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private CustomUserDetailsService userDetailsService; // Add this

    @Autowired
    private com.employeemanagement.repository.EmployeeRepository employeeRepository;

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest loginRequest) {
        log.info("Login attempt for email: {}", loginRequest.getEmail());
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getEmail(),
                            loginRequest.getPassword()));
            log.info("Authentication successful for: {}", loginRequest.getEmail());

            UserDetails userDetails = (UserDetails) authentication.getPrincipal();

            // Update last login
            User user = userRepository.findByEmail(loginRequest.getEmail())
                    .orElseThrow(() -> new RuntimeException("User not found"));
            user.setLastLogin(LocalDateTime.now());
            user.setFailedLoginAttempts(0);
            userRepository.save(user);

            // Generate tokens - PASS UserDetails, not User
            String jwtToken = jwtService.generateToken(userDetails);
            String refreshToken = jwtService.generateRefreshToken(userDetails);

            Map<String, Object> response = new HashMap<>();
            response.put("token", jwtToken);
            response.put("refreshToken", refreshToken);
            response.put("user", createUserResponse(user));
            response.put("tokenType", "Bearer");
            response.put("expiresIn", 604800); // 7 days in seconds

            return ResponseEntity.ok(response);
        } catch (org.springframework.security.core.AuthenticationException e) {
            log.error("Login failed for {}: {}", loginRequest.getEmail(), e.getMessage());
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("message", "Invalid email or password");
            return ResponseEntity.status(401).body(errorResponse);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody User user) {
        // Check if user already exists
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new RuntimeException("Email already registered");
        }

        // Encode password
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());

        // Auto-assign role based on email domain (overriding default EMPLOYEE if
        // applicable)
        if (user.getRole() == null || "EMPLOYEE".equals(user.getRole())) {
            String email = user.getEmail().toLowerCase();
            if (email.endsWith("@company.com") && email.startsWith("admin")) {
                user.setRole("ADMIN");
            } else if (email.endsWith("@company.com") && email.startsWith("manager")) {
                user.setRole("MANAGER");
            } else {
                user.setRole("EMPLOYEE");
            }
        }

        log.info("Registering user: {} with role: {}", user.getEmail(), user.getRole());

        // Generate employeeId for user
        String employeeId = "EMP" + java.util.UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        user.setEmployeeId(employeeId);

        User savedUser = userRepository.save(user);

        // Create corresponding Employee record
        com.employeemanagement.model.Employee employee = new com.employeemanagement.model.Employee();
        employee.setEmployeeId(employeeId);
        employee.setFirstName(user.getFirstName());
        employee.setLastName(user.getLastName());
        employee.setEmail(user.getEmail());
        employee.setDepartment(user.getDepartment() != null ? user.getDepartment() : "General");
        employee.setStatus("ACTIVE");
        employee.setHireDate(java.time.LocalDate.now());
        employee.setCreatedAt(LocalDateTime.now());
        employee.setUpdatedAt(LocalDateTime.now());
        employeeRepository.save(employee);
        log.info("Corresponding employee record created for registered user: {}", employeeId);

        // Load UserDetails from the saved User
        UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());

        // Generate token for auto-login - PASS UserDetails, not User
        String jwtToken = jwtService.generateToken(userDetails);
        String refreshToken = jwtService.generateRefreshToken(userDetails);

        Map<String, Object> response = new HashMap<>();
        response.put("token", jwtToken);
        response.put("refreshToken", refreshToken);
        response.put("user", createUserResponse(savedUser));
        response.put("message", "User registered successfully");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/refresh")
    public ResponseEntity<Map<String, Object>> refreshToken(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refreshToken");

        // Extract username from refresh token
        String username = jwtService.extractUsername(refreshToken);

        if (username != null) {
            // Load UserDetails
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            // Validate refresh token
            if (jwtService.isTokenValid(refreshToken, userDetails)) {
                // Generate new tokens
                String newAccessToken = jwtService.generateToken(userDetails);
                String newRefreshToken = jwtService.generateRefreshToken(userDetails);

                Map<String, Object> response = new HashMap<>();
                response.put("token", newAccessToken);
                response.put("refreshToken", newRefreshToken);

                return ResponseEntity.ok(response);
            }
        }

        throw new RuntimeException("Invalid refresh token");
    }

    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getProfile(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return ResponseEntity.ok(createUserResponse(user));
    }

    /**
     * Validate a JWT token - checks if it's still valid and not expired
     * This is called by the frontend when the page is refreshed to check if user is
     * still logged in
     */
    @PostMapping("/validate")
    public ResponseEntity<Map<String, Object>> validateToken(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        Map<String, Object> response = new HashMap<>();

        try {
            if (token == null || token.isEmpty()) {
                response.put("valid", false);
                response.put("message", "No token provided");
                return ResponseEntity.ok(response);
            }

            // Extract username from token
            String username = jwtService.extractUsername(token);

            if (username != null) {
                // Load user details and validate token
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                if (jwtService.isTokenValid(token, userDetails)) {
                    // Token is valid - also return user info
                    User user = userRepository.findByEmail(username)
                            .orElse(null);

                    response.put("valid", true);
                    response.put("message", "Token is valid");
                    if (user != null) {
                        response.put("user", createUserResponse(user));
                    }
                    return ResponseEntity.ok(response);
                }
            }

            response.put("valid", false);
            response.put("message", "Token is invalid or expired");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            response.put("valid", false);
            response.put("message", "Token validation failed: " + e.getMessage());
            return ResponseEntity.ok(response);
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(@RequestBody Map<String, String> request,
            Authentication authentication) {
        String email = authentication.getName();
        String currentPassword = request.get("currentPassword");
        String newPassword = request.get("newPassword");

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Invalid current password");
        }

        user.setPassword(passwordEncoder.encode(newPassword));
        user.setPasswordChangedAt(LocalDateTime.now());
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Password changed successfully");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/preferences")
    public ResponseEntity<Map<String, Object>> updatePreferences(@RequestBody Map<String, Object> preferences,
            Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        try {
            // Convert map to JSON string
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            String jsonPreferences = mapper.writeValueAsString(preferences);

            user.setPreferences(jsonPreferences);
            userRepository.save(user);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Preferences updated successfully");
            response.put("preferences", preferences); // Return the map back
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            throw new RuntimeException("Error saving preferences: " + e.getMessage());
        }
    }

    private Map<String, Object> createUserResponse(User user) {
        Map<String, Object> userResponse = new HashMap<>();
        userResponse.put("id", user.getId());
        userResponse.put("email", user.getEmail());
        userResponse.put("employeeId", user.getEmployeeId());
        userResponse.put("firstName", user.getFirstName());
        userResponse.put("lastName", user.getLastName());
        userResponse.put("fullName", user.getFullName());
        userResponse.put("role", user.getRole());
        userResponse.put("department", user.getDepartment());
        userResponse.put("isActive", user.getIsActive());
        userResponse.put("lastLogin", user.getLastLogin());

        // Add preferences to response
        try {
            if (user.getPreferences() != null) {
                com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                userResponse.put("preferences", mapper.readValue(user.getPreferences(), Map.class));
            } else {
                userResponse.put("preferences", new HashMap<>());
            }
        } catch (Exception e) {
            log.error("Error parsing preferences for user {}: {}", user.getEmail(), e.getMessage());
            userResponse.put("preferences", new HashMap<>());
        }

        return userResponse;
    }
}