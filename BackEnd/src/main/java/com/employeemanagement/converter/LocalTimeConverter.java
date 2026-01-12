package com.employeemanagement.converter;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class LocalTimeConverter implements AttributeConverter<LocalTime, String> {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_TIME;

    @Override
    public String convertToDatabaseColumn(LocalTime attribute) {
        return (attribute == null) ? null : attribute.format(FORMATTER);
    }

    @Override
    public LocalTime convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }

        // Handle cases where SQLite might return a full date-time string
        // or numeric milliseconds
        if (dbData.matches("\\d+")) {
            try {
                long ms = Long.parseLong(dbData);
                return java.time.Instant.ofEpochMilli(ms).atZone(java.time.ZoneId.systemDefault()).toLocalTime();
            } catch (Exception e) {
                // Ignore and try other formats
            }
        }

        String timePart = dbData;
        if (dbData.contains(" ")) {
            String[] parts = dbData.split(" ");
            if (parts.length > 1) {
                timePart = parts[1];
            }
        } else if (dbData.contains("T")) {
            String[] parts = dbData.split("T");
            if (parts.length > 1) {
                timePart = parts[1];
            }
        }

        try {
            return LocalTime.parse(timePart, FORMATTER);
        } catch (Exception e) {
            try {
                return LocalTime.parse(timePart); // Default ISO_LOCAL_TIME
            } catch (Exception e2) {
                System.err.println("Failed to parse time string: " + dbData);
                return null;
            }
        }
    }
}
