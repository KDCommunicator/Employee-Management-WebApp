// Currency formatting
export const formatCurrency = (amount, currency = 'USD') => {
    if (amount === null || amount === undefined) return 'N/A';

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
};

// Date formatting
export const formatDate = (dateString, format = 'medium') => {
    if (!dateString) return 'N/A';

    const date = new Date(dateString);

    const options = {
        short: {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        },
        medium: {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        },
        long: {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        },
        time: {
            hour: '2-digit',
            minute: '2-digit',
        },
        datetime: {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        },
    };

    return date.toLocaleDateString('en-US', options[format] || options.medium);
};

// Percentage formatting
export const formatPercentage = (value, decimals = 1) => {
    if (value === null || value === undefined) return 'N/A';
    return `${value.toFixed(decimals)}%`;
};

// File size formatting
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Phone number formatting
export const formatPhoneNumber = (phoneNumber) => {
    if (!phoneNumber) return 'N/A';

    // Remove all non-numeric characters
    const cleaned = phoneNumber.replace(/\D/g, '');

    // Format based on length
    if (cleaned.length === 10) {
        return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    } else if (cleaned.length === 11) {
        return `+${cleaned[0]} (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
    }

    return phoneNumber;
};

// Truncate text
export const truncateText = (text, maxLength = 100) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;

    return text.substring(0, maxLength) + '...';
};

// Capitalize first letter
export const capitalize = (text) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

// Format duration
export const formatDuration = (minutes) => {
    if (!minutes) return '0m';

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    if (hours === 0) {
        return `${remainingMinutes}m`;
    } else if (remainingMinutes === 0) {
        return `${hours}h`;
    } else {
        return `${hours}h ${remainingMinutes}m`;
    }
};

// Format rating stars
export const formatRating = (rating, maxRating = 5) => {
    if (!rating) return 'Not rated';
    return `${rating.toFixed(1)}/${maxRating}`;
};

// Format employee name
export const formatEmployeeName = (firstName, lastName) => {
    if (!firstName && !lastName) return 'Unknown';
    return `${firstName || ''} ${lastName || ''}`.trim();
};