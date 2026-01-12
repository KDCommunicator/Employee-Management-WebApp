import axiosInstance from './axiosConfig';

export const attendanceAPI = {
    // Record attendance
    recordAttendance: async (attendanceData) => {
        const response = await axiosInstance.post('/attendance', attendanceData);
        return response.data;
    },

    // Update attendance (Check-out)
    update: async (id, attendanceData) => {
        const response = await axiosInstance.put(`/attendance/${id}`, attendanceData);
        return response.data;
    },

    // Get employee attendance
    getEmployeeAttendance: async (employeeId, date = null) => {
        const params = date ? { date } : {};
        const response = await axiosInstance.get(`/attendance/employee/${employeeId}`, { params });
        return response.data;
    },

    // Get attendance summary
    getAttendanceSummary: async (employeeId, startDate, endDate) => {
        const response = await axiosInstance.get('/attendance/summary', {
            params: { employeeId, startDate, endDate }
        });
        return response.data;
    },

    // Get today's attendance
    getTodayAttendance: async () => {
        const response = await axiosInstance.get('/attendance/today');
        return response.data;
    },

    // Get attendance stats
    getAttendanceStats: async (period = 'month') => {
        const response = await axiosInstance.get('/attendance/stats', { params: { period } });
        return response.data;
    },

    // Get attendance for a specific date range
    getAttendanceByDateRange: async (startDate, endDate, department = null) => {
        const params = { startDate, endDate };
        if (department) params.department = department;
        const response = await axiosInstance.get('/attendance/range', { params });
        return response.data;
    },

    // Complete day and get summary
    completeDay: async (employeeId) => {
        const response = await axiosInstance.post(`/attendance/complete?employeeId=${employeeId}`);
        return response.data;
    },

    // Get daily stats
    getDailyStats: async () => {
        const response = await axiosInstance.get('/attendance/today/stats');
        return response.data;
    }
};