package com.employeemanagement.converter;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class LocalDateConverter implements AttributeConverter<LocalDate, String> {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE;

    @Override
    public String convertToDatabaseColumn(LocalDate attribute) {
        return (attribute == null) ? null : attribute.format(FORMATTER);
    }

    @Override
    public LocalDate convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }

        if (dbData.matches("\\d+")) {
            try {
                long ms = Long.parseLong(dbData);
                return java.time.Instant.ofEpochMilli(ms).atZone(java.time.ZoneId.systemDefault()).toLocalDate();
            } catch (Exception e) {
                // Ignore and try other formats
            }
        }

        String datePart = dbData;
        if (dbData.contains(" ")) {
            datePart = dbData.split(" ")[0];
        } else if (dbData.contains("T")) {
            datePart = dbData.split("T")[0];
        }

        try {
            return LocalDate.parse(datePart, FORMATTER);
        } catch (Exception e) {
            // If it's still failing, try common ISO formats or log and return null
            try {
                return LocalDate.parse(datePart); // Default ISO_LOCAL_DATE
            } catch (Exception e2) {
                System.err.println("Failed to parse date string: " + dbData);
                return null;
            }
        }
    }
}
