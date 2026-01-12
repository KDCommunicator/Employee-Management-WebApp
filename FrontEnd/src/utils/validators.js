// Email validation
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Phone validation
export const isValidPhone = (phone) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(phone.replace(/\D/g, ''));
};

// URL validation
export const isValidUrl = (url) => {
    try {
        new URL(url);
        return true;
    } catch {
        return false;
    }
};

// Password validation
export const isValidPassword = (password) => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
};

// Date validation
export const isValidDate = (dateString) => {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
};

// Number range validation
export const isInRange = (value, min, max) => {
    const num = parseFloat(value);
    return !isNaN(num) && num >= min && num <= max;
};

// Required field validation
export const isRequired = (value) => {
    return value !== null && value !== undefined && value.toString().trim().length > 0;
};

// Array validation
export const isValidArray = (array, minLength = 0) => {
    return Array.isArray(array) && array.length >= minLength;
};

// Object validation
export const isValidObject = (obj) => {
    return obj !== null && typeof obj === 'object' && !Array.isArray(obj);
};

// File type validation
export const isValidFileType = (fileName, allowedTypes) => {
    const extension = fileName.split('.').pop().toLowerCase();
    return allowedTypes.includes(`.${extension}`);
};

// File size validation
export const isValidFileSize = (fileSize, maxSizeMB) => {
    const maxSizeBytes = maxSizeMB * 1024 * 1024;
    return fileSize <= maxSizeBytes;
};

// Social security number validation
export const isValidSSN = (ssn) => {
    const ssnRegex = /^\d{3}-\d{2}-\d{4}$/;
    return ssnRegex.test(ssn);
};

// ZIP code validation
export const isValidZipCode = (zipCode) => {
    const zipRegex = /^\d{5}(-\d{4})?$/;
    return zipRegex.test(zipCode);
};

// Credit card validation (Luhn algorithm)
export const isValidCreditCard = (cardNumber) => {
    const cleaned = cardNumber.replace(/\D/g, '');
    let sum = 0;
    let isEven = false;

    for (let i = cleaned.length - 1; i >= 0; i--) {
        let digit = parseInt(cleaned.charAt(i), 10);

        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }

        sum += digit;
        isEven = !isEven;
    }

    return sum % 10 === 0;
};