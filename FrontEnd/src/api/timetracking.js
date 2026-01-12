import axiosInstance from './axiosConfig';

export const timetrackingAPI = {
    // Get all time entries
    getAll: async (params = {}) => {
        const response = await axiosInstance.get('/time-tracking', { params });
        return response.data;
    },

    // Get time entry by ID
    getById: async (id) => {
        const response = await axiosInstance.get(`/time-tracking/${id}`);
        return response.data;
    },

    // Create time entry
    create: async (timeData) => {
        const response = await axiosInstance.post('/time-tracking', timeData);
        return response.data;
    },

    // Update time entry
    update: async (id, timeData) => {
        const response = await axiosInstance.put(`/time-tracking/${id}`, timeData);
        return response.data;
    },

    // Delete time entry
    delete: async (id) => {
        const response = await axiosInstance.delete(`/time-tracking/${id}`);
        return response.data;
    },

    // Get employee time entries
    getEmployeeEntries: async (employeeId, startDate, endDate) => {
        const response = await axiosInstance.get(`/time-tracking/employee/${employeeId}`, {
            params: { startDate, endDate }
        });
        return response.data;
    },

    // Get active entries for an employee
    getActiveEntries: async (employeeId) => {
        const response = await axiosInstance.get(`/time-tracking/employee/${employeeId}/active`);
        return response.data;
    },

    // Get project time entries
    getProjectEntries: async (projectId, startDate, endDate) => {
        const response = await axiosInstance.get(`/time-tracking/project/${projectId}`, {
            params: { startDate, endDate }
        });
        return response.data;
    },

    // Get time summary
    getSummary: async (employeeId, period = 'week') => {
        const response = await axiosInstance.get(`/time-tracking/summary/${employeeId}`, {
            params: { period }
        });
        return response.data;
    },

    // Get time stats
    getTimeStats: async (employeeId, startDate, endDate) => {
        const response = await axiosInstance.get(`/time-tracking/employee/${employeeId}/stats`, {
            params: { startDate, endDate }
        });
        return response.data;
    },

    // Submit time for approval
    submitForApproval: async (entryIds) => {
        const response = await axiosInstance.post('/time-tracking/submit', { entryIds });
        return response.data;
    }
};