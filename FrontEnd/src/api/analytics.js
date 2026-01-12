import axiosInstance from './axiosConfig';

export const analyticsAPI = {
    // Get dashboard stats
    getDashboardStats: async () => {
        const response = await axiosInstance.get('/analytics/dashboard');
        return response.data;
    },

    // Get personalized employee dashboard stats
    getEmployeeDashboardStats: async (employeeId) => {
        const response = await axiosInstance.get(`/analytics/dashboard/employee/${employeeId}`);
        return response.data;
    },

    getStrategicInsights: async () => {
        const response = await axiosInstance.get('/analytics/strategic');
        return response.data;
    },

    // Get attendance analytics
    getAttendanceAnalytics: async (period = 'MONTHLY') => {
        const response = await axiosInstance.get('/analytics/attendance', { params: { period } });
        return response.data;
    },

    // Get performance analytics
    getPerformanceAnalytics: async () => {
        const response = await axiosInstance.get('/analytics/performance');
        return response.data;
    },

    // Get task analytics
    getTaskAnalytics: async (employeeId = null, period = 'MONTHLY') => {
        const params = { period };
        if (employeeId) params.employeeId = employeeId;
        const response = await axiosInstance.get('/analytics/tasks', { params });
        return response.data;
    },

    // Get payroll analytics
    getPayrollAnalytics: async (yearMonth = null) => {
        const params = yearMonth ? { yearMonth } : {};
        const response = await axiosInstance.get('/analytics/payroll', { params });
        return response.data;
    },

    // Get time tracking analytics
    getTimeTrackingAnalytics: async (period = 'MONTHLY') => {
        const response = await axiosInstance.get('/analytics/time-tracking', { params: { period } });
        return response.data;
    },

    // Combined analytics method
    getAnalytics: async (filters = {}) => {
        const { dateRange = 'month', department } = filters;

        // Fetch all required data in parallel
        const [attendance, performance, dashboard] = await Promise.all([
            analyticsAPI.getAttendanceAnalytics(dateRange.toUpperCase()),
            analyticsAPI.getPerformanceAnalytics(),
            analyticsAPI.getDashboardStats()
        ]);

        // Transform data as needed
        let departmentsData = dashboard.departments || [];
        let revenueData = dashboard.revenue || [];
        let performanceData = performance.data || performance || [];
        let attendanceData = attendance.data || attendance || [];

        // Filter by department if specified
        if (department && department !== 'all') {
            departmentsData = departmentsData.filter(
                dept => dept.department.toLowerCase() === department.toLowerCase()
            );
            performanceData = performanceData.filter(
                perf => perf.department.toLowerCase() === department.toLowerCase()
            );
        }

        return {
            attendance: attendanceData,
            performance: performanceData,
            departments: departmentsData,
            revenue: revenueData,
            dashboard: {
                totalEmployees: dashboard.totalEmployees || 0,
                attendanceRate: dashboard.attendanceRate || 0,
                averageSalary: dashboard.avgSalary || dashboard.averageSalary || 0,
                productivity: dashboard.productivity || 0,
                trainingCompletion: dashboard.trainingCompletion || 0,
                satisfaction: dashboard.satisfaction || 0,
                turnoverRate: dashboard.turnoverRate || 0
            },
            isMockData: false
        };
    }
};