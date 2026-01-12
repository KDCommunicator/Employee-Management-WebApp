import axiosInstance from './axiosConfig';

export const eventsAPI = {
    getAll: async (startDate, endDate) => {
        try {
            const params = new URLSearchParams();
            if (startDate) params.append('startDate', startDate);
            if (endDate) params.append('endDate', endDate);

            const response = await axiosInstance.get('/events', { params });
            return response.data;
        } catch (error) {
            console.error('Failed to fetch events:', error);
            console.error('Error details:', error.response?.data);
            throw error;
        }
    },

    create: async (eventData) => {
        try {
            console.log('Creating event with data:', eventData);
            const response = await axiosInstance.post('/events', eventData);
            return response.data;
        } catch (error) {
            console.error('Failed to create event:', error);
            console.error('Error response:', error.response?.data);
            console.error('Error status:', error.response?.status);
            console.error('Event data sent:', eventData);
            throw error;
        }
    },

    delete: async (id) => {
        try {
            await axiosInstance.delete(`/events/${id}`);
        } catch (error) {
            console.error('Failed to delete event:', error);
            console.error('Error details:', error.response?.data);
            throw error;
        }
    }
};
