import axiosInstance from './axiosConfig';

export const applicationsAPI = {
    apply: async (data) => {
        const response = await axiosInstance.post('/job-applications', data);
        return response.data;
    },

    getByPosition: async (positionId) => {
        const response = await axiosInstance.get(`/job-applications/position/${positionId}`);
        return response.data;
    },

    getByEmployee: async (employeeId) => {
        const response = await axiosInstance.get(`/job-applications/employee/${employeeId}`);
        return response.data;
    },

    checkApplication: async (positionId, employeeId) => {
        const response = await axiosInstance.get(`/job-applications/check?positionId=${positionId}&employeeId=${employeeId}`);
        return response.data;
    },

    updateStatus: async (id, status) => {
        const response = await axiosInstance.patch(`/job-applications/${id}/status`, status, {
            headers: { 'Content-Type': 'text/plain' }
        });
        return response.data;
    }
};
