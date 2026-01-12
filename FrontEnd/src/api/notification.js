import axios from './axiosConfig';

export const notificationAPI = {
    getAll: async () => {
        const response = await axios.get('/notifications');
        return response.data;
    },

    getUnreadCount: async () => {
        const response = await axios.get('/notifications/unread-count');
        return response.data;
    },

    markAsRead: async (id) => {
        const response = await axios.put(`/notifications/${id}/read`);
        return response.data;
    },

    markAllAsRead: async () => {
        const response = await axios.put('/notifications/read-all');
        return response.data;
    },

    deleteNotification: async (id) => {
        const response = await axios.delete(`/notifications/${id}`);
        return response.data;
    }
};
