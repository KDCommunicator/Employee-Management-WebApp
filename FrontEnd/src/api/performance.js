import axiosInstance from './axiosConfig';

export const performanceAPI = {
    // Get all performance reviews
    getAll: async () => {
        const response = await axiosInstance.get('/performance');
        return response.data;
    },

    // Get review by ID
    getById: async (id) => {
        const response = await axiosInstance.get(`/performance/${id}`);
        return response.data;
    },

    // Create performance review
    create: async (reviewData) => {
        const response = await axiosInstance.post('/performance', reviewData);
        return response.data;
    },

    // Update performance review
    update: async (id, reviewData) => {
        const response = await axiosInstance.put(`/performance/${id}`, reviewData);
        return response.data;
    },

    // Delete performance review
    delete: async (id) => {
        const response = await axiosInstance.delete(`/performance/${id}`);
        return response.data;
    },

    // Get employee reviews
    getEmployeeReviews: async (employeeId) => {
        const response = await axiosInstance.get(`/performance/employee/${employeeId}`);
        return response.data;
    },

    // Submit feedback
    submitFeedback: async (reviewId, feedbackData) => {
        const response = await axiosInstance.post(`/performance/${reviewId}/feedback`, feedbackData);
        return response.data;
    },

    // Get performance metrics
    getMetrics: async (employeeId) => {
        const response = await axiosInstance.get(`/performance/stats/${employeeId}`);
        return response.data;
    },

    // Get performance stats
    getPerformanceStats: async (department = null, period = 'quarter') => {
        const response = await axiosInstance.get('/performance/stats', {
            params: { department, period }
        });
        return response.data;
    },

    // Schedule performance reviews
    scheduleReviews: async (employeeIds, reviewType, dueDate) => {
        const response = await axiosInstance.post('/performance/schedule', {
            employeeIds,
            reviewType,
            dueDate
        });
        return response.data;
    }
};