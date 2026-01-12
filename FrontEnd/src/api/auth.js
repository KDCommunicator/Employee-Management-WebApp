import axiosInstance from './axiosConfig';

export const authAPI = {
    login: async (credentials) => {
        const response = await axiosInstance.post('/auth/login', credentials);
        return response.data;
    },

    register: async (userData) => {
        const response = await axiosInstance.post('/auth/register', userData);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    getProfile: async () => {
        const response = await axiosInstance.get('/auth/profile');
        return response.data;
    },

    refreshToken: async (refreshToken) => {
        const response = await axiosInstance.post('/auth/refresh', { refreshToken });
        return response.data;
    },

    changePassword: async (data) => {
        const response = await axiosInstance.post('/auth/change-password', data);
        return response.data;
    },

    updatePreferences: async (data) => {
        const response = await axiosInstance.post('/auth/preferences', data);
        return response.data;
    },
};