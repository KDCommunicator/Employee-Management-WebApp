import axiosInstance from './axiosConfig';

export const searchAPI = {
    globalSearch: async (keyword) => {
        const response = await axiosInstance.get('/search', {
            params: { keyword }
        });
        return response.data;
    }
};
