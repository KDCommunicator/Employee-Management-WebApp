import axiosInstance from './axiosConfig';

export const trainingAPI = {
    // Get all trainings
    getAll: async () => {
        const response = await axiosInstance.get('/trainings');
        return response.data;
    },

    // Get training by ID
    getById: async (id) => {
        const response = await axiosInstance.get(`/trainings/${id}`);
        return response.data;
    },

    // Create training
    create: async (trainingData) => {
        const response = await axiosInstance.post('/trainings', trainingData);
        return response.data;
    },

    // Update training
    update: async (id, trainingData) => {
        const response = await axiosInstance.put(`/trainings/${id}`, trainingData);
        return response.data;
    },

    // Delete training
    delete: async (id) => {
        const response = await axiosInstance.delete(`/trainings/${id}`);
        return response.data;
    },

    // Get training participants
    getParticipants: async (trainingId) => {
        const response = await axiosInstance.get(`/trainings/${trainingId}/participants`);
        return response.data;
    },

    // Cancel training
    cancel: async (id) => {
        const response = await axiosInstance.put(`/trainings/${id}/cancel`);
        return response.data;
    },

    // Register participant
    registerParticipant: async (trainingId, employeeId) => {
        const response = await axiosInstance.post(`/trainings/${trainingId}/register`, { employeeId });
        return response.data;
    },

    // Update participant status
    updateParticipantStatus: async (trainingId, participantId, status) => {
        const response = await axiosInstance.put(`/trainings/${trainingId}/participants/${participantId}`, { status });
        return response.data;
    },

    // Get training analytics
    getTrainingAnalytics: async (trainingId) => {
        const response = await axiosInstance.get(`/trainings/${trainingId}/analytics`);
        return response.data;
    },

    // Get training statistics
    getTrainingStats: async (period = 'quarter') => {
        const response = await axiosInstance.get('/trainings/stats', { params: { period } });
        return response.data;
    },

    // Schedule training session
    scheduleSession: async (trainingId, sessionData) => {
        const response = await axiosInstance.post(`/trainings/${trainingId}/sessions`, sessionData);
        return response.data;
    },

    // Get trainings for specific employee
    getEmployeeTrainings: async (employeeId) => {
        const response = await axiosInstance.get(`/trainings/employee/${employeeId}`);
        return response.data;
    },

    // Get certifications for specific employee
    getCertifications: async (employeeId) => {
        const response = await axiosInstance.get(`/trainings/employee/${employeeId}/certifications`);
        return response.data;
    }
};