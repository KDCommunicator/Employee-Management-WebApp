import axiosInstance from './axiosConfig';

export const employeesAPI = {
    // Get all employees
    getAll: async (params = {}) => {
        const response = await axiosInstance.get('/employees', { params });
        return response.data;
    },

    // Get single employee
    getById: async (id) => {
        const response = await axiosInstance.get(`/employees/${id}`);
        return response.data;
    },

    // Get by employee string ID
    getByEmployeeId: async (employeeId) => {
        const response = await axiosInstance.get(`/employees/eid/${employeeId}`);
        return response.data;
    },

    // Create employee
    create: async (employeeData) => {
        const response = await axiosInstance.post('/employees', employeeData);
        return response.data;
    },

    // Update employee
    update: async (id, employeeData) => {
        const response = await axiosInstance.put(`/employees/${id}`, employeeData);
        return response.data;
    },

    // Update by employee string ID
    updateByEmployeeId: async (employeeId, employeeData) => {
        const response = await axiosInstance.put(`/employees/eid/${employeeId}`, employeeData);
        return response.data;
    },

    // Delete employee
    delete: async (id) => {
        const response = await axiosInstance.delete(`/employees/${id}`);
        return response.data;
    },

    // Delete by employee string ID
    deleteByEmployeeId: async (employeeId) => {
        const response = await axiosInstance.delete(`/employees/eid/${employeeId}`);
        return response.data;
    },

    // Search employees
    search: async (keyword) => {
        const response = await axiosInstance.get(`/employees/search/${keyword}`);
        return response.data;
    },

    // Get by department
    getByDepartment: async (department) => {
        const response = await axiosInstance.get(`/employees/department/${department}`);
        return response.data;
    },

    // Get by status
    getByStatus: async (status) => {
        const response = await axiosInstance.get(`/employees/status/${status}`);
        return response.data;
    },

    // Get employee stats
    getEmployeeStats: async () => {
        const response = await axiosInstance.get('/employees/stats');
        return response.data;
    },

    // Get employees with pagination
    getWithPagination: async (page = 1, limit = 10, filters = {}) => {
        const response = await axiosInstance.get('/employees/paginated', {
            params: { page, limit, ...filters }
        });
        return response.data;
    }
};