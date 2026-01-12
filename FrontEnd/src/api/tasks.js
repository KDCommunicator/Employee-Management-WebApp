import axiosInstance from './axiosConfig';

export const tasksAPI = {
    // Get all tasks
    getAll: async (employeeId = null, status = null, priority = null) => {
        const params = {};
        if (employeeId) params.employeeId = employeeId;
        if (status) params.status = status;
        if (priority) params.priority = priority;
        const response = await axiosInstance.get('/tasks', { params });
        return response.data;
    },

    // Get task by ID
    getById: async (id) => {
        const response = await axiosInstance.get(`/tasks/${id}`);
        return response.data;
    },

    // Create task
    create: async (taskData) => {
        const response = await axiosInstance.post('/tasks', taskData);
        return response.data;
    },

    // Update task
    update: async (id, taskData) => {
        const response = await axiosInstance.put(`/tasks/${id}`, taskData);
        return response.data;
    },

    // Delete task
    delete: async (id) => {
        const response = await axiosInstance.delete(`/tasks/${id}`);
        return response.data;
    },

    // Get tasks by employee
    getByEmployee: async (employeeId) => {
        const response = await axiosInstance.get(`/tasks/employee/${employeeId}`);
        return response.data;
    },

    // Get tasks by project
    getByProject: async (projectId) => {
        const response = await axiosInstance.get(`/tasks/project/${projectId}`);
        return response.data;
    },

    // Update task status
    updateStatus: async (id, status, progress = null) => {
        const params = { status };
        if (progress !== null) params.progress = progress;
        const response = await axiosInstance.put(`/tasks/${id}/status`, null, { params });
        return response.data;
    },

    // Get task dashboard
    getDashboard: async (employeeId = null) => {
        const params = employeeId ? { employeeId } : {};
        const response = await axiosInstance.get('/tasks/dashboard', { params });
        return response.data;
    },

    // Get task stats
    getTaskStats: async (period = 'month') => {
        const response = await axiosInstance.get('/tasks/stats', { params: { period } });
        return response.data;
    },

    // Search tasks
    searchTasks: async (query, filters = {}) => {
        const response = await axiosInstance.get('/tasks/search', {
            params: { q: query, ...filters }
        });
        return response.data;
    },

    // Get task comments
    getComments: async (taskId) => {
        const response = await axiosInstance.get(`/tasks/${taskId}/comments`);
        return response.data;
    },

    // Add task comment
    addComment: async (taskId, commentData) => {
        const response = await axiosInstance.post(`/tasks/${taskId}/comments`, commentData);
        return response.data;
    }
};