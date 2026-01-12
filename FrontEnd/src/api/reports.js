import axiosInstance from './axiosConfig';

export const reportAPI = {
    getSummary: async (type, range) => {
        const response = await axiosInstance.get('/reports/summary', {
            params: { type, range }
        });
        return response.data;
    }
};
