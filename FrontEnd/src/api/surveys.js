import axiosInstance from './axiosConfig';

export const surveysAPI = {
    // Get all surveys
    getAll: async () => {
        const response = await axiosInstance.get('/surveys');
        return response.data;
    },

    // Get survey by ID
    getById: async (id) => {
        const response = await axiosInstance.get(`/surveys/${id}`);
        return response.data;
    },

    // Create survey
    create: async (surveyData) => {
        const response = await axiosInstance.post('/surveys', surveyData);
        return response.data;
    },

    // Update survey
    update: async (id, surveyData) => {
        const response = await axiosInstance.put(`/surveys/${id}`, surveyData);
        return response.data;
    },

    // Delete survey
    delete: async (id) => {
        const response = await axiosInstance.delete(`/surveys/${id}`);
        return response.data;
    },

    // Get survey responses
    getResponses: async (surveyId) => {
        const response = await axiosInstance.get(`/surveys/${surveyId}/responses`);
        return response.data;
    },

    // Submit survey response
    submitResponse: async (surveyId, responseData) => {
        const response = await axiosInstance.post(`/surveys/${surveyId}/respond`, responseData);
        return response.data;
    },

    // Get survey analytics
    getAnalytics: async (surveyId) => {
        const response = await axiosInstance.get(`/surveys/${surveyId}/analytics`);
        return response.data;
    },

    // Get survey stats
    getSurveyStats: async (period = 'quarter') => {
        const response = await axiosInstance.get('/surveys/stats', { params: { period } });
        return response.data;
    },

    // Publish survey
    publishSurvey: async (surveyId) => {
        const response = await axiosInstance.post(`/surveys/${surveyId}/publish`);
        return response.data;
    },

    // Clone survey
    cloneSurvey: async (surveyId, modifications = {}) => {
        const response = await axiosInstance.post(`/surveys/${surveyId}/clone`, modifications);
        return response.data;
    },

    // Get employee's own response
    getMyResponse: async (surveyId, employeeId) => {
        try {
            const response = await axiosInstance.get(`/surveys/${surveyId}/my-response`, {
                params: { employeeId }
            });
            return response.data;
        } catch (error) {
            if (error.response?.status === 404) {
                return null; // No response yet
            }
            throw error;
        }
    }
};