import { useCallback, useState } from 'react';
import { useAuth } from './useAuth';

export const useApi = (apiFunction) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { logout } = useAuth();

    const execute = useCallback(async (...args) => {
        try {
            setLoading(true);
            setError(null);
            const result = await apiFunction(...args);
            setData(result);
            return result;
        } catch (err) {
            setError(err);

            // Auto logout on 401 Unauthorized
            if (err.response?.status === 401) {
                logout();
            }

            throw err;
        } finally {
            setLoading(false);
        }
    }, [apiFunction, logout]);

    return {
        data,
        loading,
        error,
        execute,
        setData
    };
};

export const useApiState = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    return {
        data,
        loading,
        error,
        setData,
        setLoading,
        setError
    };
};