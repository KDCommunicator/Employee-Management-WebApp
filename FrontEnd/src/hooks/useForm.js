import { useCallback, useState } from 'react';
import * as validators from '../utils/validators';

const useForm = (initialValues = {}, validationRules = {}) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    const handleChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        const inputValue = type === 'checkbox' ? checked : value;

        setValues(prev => ({
            ...prev,
            [name]: inputValue
        }));

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    }, [errors]);

    const handleBlur = useCallback((e) => {
        const { name } = e.target;
        setTouched(prev => ({
            ...prev,
            [name]: true
        }));
    }, []);

    const setFieldValue = useCallback((name, value) => {
        setValues(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    const resetForm = useCallback(() => {
        setValues(initialValues);
        setErrors({});
        setTouched({});
    }, [initialValues]);

    const validateField = useCallback((name, value) => {
        const rules = validationRules[name];
        if (!rules) return '';

        for (const rule of rules) {
            if (rule.required && !validators.isRequired(value)) {
                return rule.message || 'This field is required';
            }

            if (rule.email && !validators.isValidEmail(value)) {
                return rule.message || 'Please enter a valid email';
            }

            if (rule.minLength && value.length < rule.minLength) {
                return rule.message || `Minimum length is ${rule.minLength}`;
            }

            if (rule.maxLength && value.length > rule.maxLength) {
                return rule.message || `Maximum length is ${rule.maxLength}`;
            }

            if (rule.pattern && !rule.pattern.test(value)) {
                return rule.message || 'Invalid format';
            }

            if (rule.custom && !rule.validator(value)) {
                return rule.message || 'Invalid value';
            }
        }

        return '';
    }, [validationRules]);

    const validateForm = useCallback(() => {
        const newErrors = {};
        let isValid = true;

        Object.keys(validationRules).forEach(name => {
            const error = validateField(name, values[name] || '');
            if (error) {
                newErrors[name] = error;
                isValid = false;
            }
        });

        setErrors(newErrors);
        return isValid;
    }, [values, validationRules, validateField]);

    return {
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        setFieldValue,
        resetForm,
        validateForm,
        setValues,
        setErrors
    };
};

export default useForm;