import axiosInstance from './axiosConfig';

export const positionsAPI = {
    getAll: async () => {
        const response = await axiosInstance.get('/positions');
        return response.data;
    },

    getById: async (id) => {
        const response = await axiosInstance.get(`/positions/${id}`);
        return response.data;
    },

    getByDepartment: async (departmentId) => {
        const response = await axiosInstance.get(`/positions/department/${departmentId}`);
        return response.data;
    },

    create: async (data) => {
        const response = await axiosInstance.post('/positions', data);
        return response.data;
    },

    update: async (id, data) => {
        const response = await axiosInstance.put(`/positions/${id}`, data);
        return response.data;
    },

    delete: async (id) => {
        const response = await axiosInstance.delete(`/positions/${id}`);
        return response.data;
    }
};