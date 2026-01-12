package com.employeemanagement.converter;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class LocalDateTimeConverter implements AttributeConverter<LocalDateTime, String> {

    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss.SSS");
    private static final DateTimeFormatter ISO_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    @Override
    public String convertToDatabaseColumn(LocalDateTime attribute) {
        return (attribute == null) ? null : attribute.format(FORMATTER);
    }

    @Override
    public LocalDateTime convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }

        // Clean up the string: replace 'T' with ' ' for consistency if we use our
        // custom formatter
        // or keep 'T' for ISO formatter.
        String cleanedData = dbData.replace("T", " ");

        // Try various formats
        try {
            // Handle numeric strings (milliseconds)
            if (dbData.matches("\\d+")) {
                try {
                    long ms = Long.parseLong(dbData);
                    return java.time.Instant.ofEpochMilli(ms).atZone(java.time.ZoneId.systemDefault())
                            .toLocalDateTime();
                } catch (Exception e) {
                    // Ignore and try other formats
                }
            }

            // 1. yyyy-MM-dd HH:mm:ss.SSS
            if (cleanedData.contains(".") && cleanedData.length() >= 21) {
                return LocalDateTime.parse(cleanedData, FORMATTER);
            }

            // 2. yyyy-MM-dd HH:mm:ss
            if (cleanedData.length() == 19) {
                return LocalDateTime.parse(cleanedData, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            }

            // 3. yyyy-MM-dd HH:mm
            if (cleanedData.length() == 16) {
                return LocalDateTime.parse(cleanedData, DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"));
            }

            // 4. yyyy-MM-dd (Date only fallback)
            if (cleanedData.length() == 10) {
                return LocalDateTime.parse(cleanedData + " 00:00:00",
                        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
            }

            // 5. Try ISO format
            return LocalDateTime.parse(dbData.replace(" ", "T"), ISO_FORMATTER);

        } catch (Exception e) {
            System.err.println("Failed to parse LocalDateTime string: " + dbData + " - Error: " + e.getMessage());
            // Last resort: if it's at least a date, try to extract just the date
            if (dbData.length() >= 10 && dbData.contains("-")) {
                try {
                    String datePart = dbData.substring(0, 10);
                    return LocalDateTime.parse(datePart + "T00:00:00");
                } catch (Exception e2) {
                    return null;
                }
            }
            return null;
        }
    }
}
