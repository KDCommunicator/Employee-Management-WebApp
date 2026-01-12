package com.employeemanagement.security.config;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;

import jakarta.annotation.PostConstruct;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private static final Logger logger = LoggerFactory.getLogger(JwtService.class);

    // Updated property names to match what's in your application.properties
    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.expiration:86400000}") // Default: 24 hours
    private long jwtExpiration;

    @Value("${jwt.refresh-expiration:604800000}") // Default: 7 days
    private long refreshExpiration;

    @PostConstruct
    public void init() {
        logger.info("=== JWT Service Initialization ===");
        logger.info("JWT Secret key loaded: {}", secretKey != null);
        if (secretKey != null) {
            logger.info("Secret key length: {}", secretKey.length());
            // Don't log the full secret for security, just first few chars
            logger.info("Secret key preview: {}...",
                    secretKey.length() > 10 ? secretKey.substring(0, 10) : secretKey);
        }
        logger.info("JWT expiration: {} ms", jwtExpiration);
        logger.info("Refresh expiration: {} ms", refreshExpiration);
        logger.info("=================================");
    }

    public String extractUsername(String token) {
        return extractClaim(token, Claims::getSubject);
    }

    public <T> T extractClaim(String token, Function<Claims, T> claimsResolver) {
        final Claims claims = extractAllClaims(token);
        return claimsResolver.apply(claims);
    }

    public String generateToken(UserDetails userDetails) {
        return generateToken(new HashMap<>(), userDetails);
    }

    public String generateToken(Map<String, Object> extraClaims, UserDetails userDetails) {
        return buildToken(extraClaims, userDetails, jwtExpiration);
    }

    public String generateRefreshToken(UserDetails userDetails) {
        return buildToken(new HashMap<>(), userDetails, refreshExpiration);
    }

    private String buildToken(
            Map<String, Object> extraClaims,
            UserDetails userDetails,
            long expiration) {
        return Jwts
                .builder()
                .setClaims(extraClaims)
                .setSubject(userDetails.getUsername())
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSignInKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public boolean isTokenValid(String token, UserDetails userDetails) {
        final String username = extractUsername(token);
        return (username.equals(userDetails.getUsername())) && !isTokenExpired(token);
    }

    private boolean isTokenExpired(String token) {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token) {
        return extractClaim(token, Claims::getExpiration);
    }

    private Claims extractAllClaims(String token) {
        return Jwts
                .parserBuilder()
                .setSigningKey(getSignInKey())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    private Key getSignInKey() {
        try {
            // Clean the secret key
            String cleanedSecret = secretKey.trim();

            // Remove any whitespace
            cleanedSecret = cleanedSecret.replaceAll("\\s", "");

            // Try different decoding strategies
            byte[] keyBytes;

            try {
                // First try regular Base64
                keyBytes = Decoders.BASE64.decode(cleanedSecret);
            } catch (Exception e1) {
                logger.warn("Regular Base64 decoding failed, trying URL-safe Base64...");
                try {
                    // Try URL-safe Base64
                    keyBytes = Decoders.BASE64URL.decode(cleanedSecret);
                } catch (Exception e2) {
                    logger.warn("URL-safe Base64 decoding failed, using string as bytes...");
                    // Last resort: use the string directly
                    keyBytes = cleanedSecret.getBytes(StandardCharsets.UTF_8);
                }
            }

            return Keys.hmacShaKeyFor(keyBytes);

        } catch (Exception e) {
            logger.error("Failed to create JWT signing key. Error: {}", e.getMessage());
            throw new RuntimeException("Failed to create JWT signing key", e);
        }
    }
}