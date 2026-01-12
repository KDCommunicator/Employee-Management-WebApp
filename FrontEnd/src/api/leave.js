import axiosInstance from './axiosConfig';

export const leaveAPI = {
    // Get all leave requests
    getAll: async () => {
        const response = await axiosInstance.get('/leave');
        return response.data;
    },

    // Get leave request by ID
    getById: async (id) => {
        const response = await axiosInstance.get(`/leave/${id}`);
        return response.data;
    },

    // Create leave request
    create: async (leaveData) => {
        const response = await axiosInstance.post('/leave', leaveData);
        return response.data;
    },

    // Update leave request
    update: async (id, leaveData) => {
        const response = await axiosInstance.put(`/leave/${id}`, leaveData);
        return response.data;
    },

    // Delete leave request
    delete: async (id) => {
        const response = await axiosInstance.delete(`/leave/${id}`);
        return response.data;
    },

    // Get employee leave requests
    getEmployeeLeaves: async (employeeId) => {
        const response = await axiosInstance.get(`/leave/employee/${employeeId}`);
        return response.data;
    },

    // Approve leave request
    approve: async (id) => {
        const response = await axiosInstance.put(`/leave/${id}/approve`);
        return response.data;
    },

    // Reject leave request
    reject: async (id, reason = '') => {
        const response = await axiosInstance.put(`/leave/${id}/reject`, { reason });
        return response.data;
    },

    // Get leave balance
    getBalance: async (employeeId) => {
        const response = await axiosInstance.get(`/leave/balance/${employeeId}`);
        return response.data;
    },

    // Get leave statistics
    getStats: async () => {
        const response = await axiosInstance.get('/leave/stats');
        return response.data;
    }
};
