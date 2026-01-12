import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { authAPI } from '../api/auth';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const isMounted = useRef(true);

    // Memoize checkAuth to prevent infinite re-renders
    const checkAuth = useCallback(async () => {
        const token = localStorage.getItem('token');

        if (!token) {
            if (isMounted.current) {
                setUser(null);
                setIsAuthenticated(false);
                setLoading(false);
            }
            return;
        }

        try {
            // Use stored user data if token exists
            const storedUser = localStorage.getItem('user');
            const parsedUser = storedUser ? JSON.parse(storedUser) : null;

            if (parsedUser && isMounted.current) {
                setUser(parsedUser);
                setIsAuthenticated(true);
            }
        } catch (err) {
            console.error('Auth check failed:', err);
            // Clear invalid tokens
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('refreshToken');

            if (isMounted.current) {
                setUser(null);
                setIsAuthenticated(false);
            }
        } finally {
            if (isMounted.current) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        checkAuth();

        return () => {
            isMounted.current = false;
        };
    }, [checkAuth]);

    const login = useCallback(async (email, password) => {
        try {
            setError(null);
            const data = await authAPI.login({ email, password });

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            // Store refresh token if provided
            if (data.refreshToken) {
                localStorage.setItem('refreshToken', data.refreshToken);
            }

            setUser(data.user);
            setIsAuthenticated(true);
            return { success: true, data };
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Login failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    }, []);

    const register = useCallback(async (userData) => {
        try {
            setError(null);
            const data = await authAPI.register(userData);

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            if (data.refreshToken) {
                localStorage.setItem('refreshToken', data.refreshToken);
            }

            setUser(data.user);
            setIsAuthenticated(true);
            return { success: true, data };
        } catch (err) {
            const errorMessage = err.response?.data?.message || 'Registration failed';
            setError(errorMessage);
            return { success: false, error: errorMessage };
        }
    }, []);

    const logout = useCallback(() => {
        // Clear all auth-related storage
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');

        // Clear state
        setUser(null);
        setIsAuthenticated(false);
        setError(null);

        // Call logout API if needed
        authAPI.logout();

        // Use window.location instead of navigate to avoid router issues
        window.location.href = '/login';
    }, []);

    const updateProfile = useCallback((userData) => {
        const updatedUser = { ...user, ...userData };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
    }, [user]);

    const hasRole = useCallback((requiredRole) => {
        if (!user) return false;
        return user.role === requiredRole;
    }, [user]);

    const hasAnyRole = useCallback((requiredRoles) => {
        if (!user) return false;
        return requiredRoles.includes(user.role);
    }, [user]);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    // Memoize the context value to prevent unnecessary re-renders
    const value = useMemo(() => ({
        user,
        loading,
        error,
        isAuthenticated,
        token: localStorage.getItem('token'),
        login,
        register,
        logout,
        updateProfile,
        hasRole,
        hasAnyRole,
        clearError,
        checkAuth,
    }), [user, loading, error, isAuthenticated, login, register, logout, updateProfile, hasRole, hasAnyRole, clearError, checkAuth]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export { AuthContext };
