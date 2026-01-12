import axiosInstance from './axiosConfig';

export const projectAPI = {
    getAll: async () => {
        const response = await axiosInstance.get('/projects');
        return response.data;
    },

    getById: async (id) => {
        const response = await axiosInstance.get(`/projects/${id}`);
        return response.data;
    },

    getByEmployee: async (employeeId) => {
        const response = await axiosInstance.get(`/projects/employee/${employeeId}`);
        return response.data;
    },

    create: async (projectData) => {
        const response = await axiosInstance.post('/projects', projectData);
        return response.data;
    },

    update: async (id, projectData) => {
        const response = await axiosInstance.put(`/projects/${id}`, projectData);
        return response.data;
    },

    delete: async (id) => {
        const response = await axiosInstance.delete(`/projects/${id}`);
        return response.data;
    },

    getMembers: async (id) => {
        const response = await axiosInstance.get(`/projects/${id}/members`);
        return response.data;
    },

    addMember: async (id, memberData) => {
        const response = await axiosInstance.post(`/projects/${id}/members`, memberData);
        return response.data;
    },

    removeMember: async (id, employeeId) => {
        const response = await axiosInstance.delete(`/projects/${id}/members/${employeeId}`);
        return response.data;
    }
};
