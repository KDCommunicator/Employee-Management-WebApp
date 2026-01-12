import axiosInstance from './axiosConfig';

export const payrollAPI = {
    // Get all payrolls
    getAll: async (yearMonth = null, employeeId = null) => {
        const params = {};
        if (yearMonth) params.yearMonth = yearMonth;
        if (employeeId) params.employeeId = employeeId;
        const response = await axiosInstance.get('/payroll', { params });
        return response.data;
    },

    // Get payroll by ID
    getById: async (id) => {
        const response = await axiosInstance.get(`/payroll/${id}`);
        return response.data;
    },

    // Generate payroll
    generate: async (month, employeeIds = null) => {
        const params = { month };
        if (employeeIds) params.employeeIds = employeeIds.join(',');
        const response = await axiosInstance.post('/payroll/generate', null, { params });
        return response.data;
    },

    // Create payroll
    create: async (payrollData) => {
        const response = await axiosInstance.post('/payroll', payrollData);
        return response.data;
    },

    // Update payroll
    update: async (id, payrollData) => {
        const response = await axiosInstance.put(`/payroll/${id}`, payrollData);
        return response.data;
    },

    // Update payroll status
    updateStatus: async (id, status) => {
        const response = await axiosInstance.put(`/payroll/${id}/status`, null, {
            params: { status }
        });
        return response.data;
    },

    // Get employee payrolls
    getEmployeePayrolls: async (employeeId) => {
        const response = await axiosInstance.get(`/payroll/employee/${employeeId}`);
        return response.data;
    },

    // Generate payslip
    generatePayslip: async (id) => {
        const response = await axiosInstance.get(`/payroll/payslip/${id}`);
        return response.data;
    },

    // Get payroll summary
    getPayrollSummary: async (month) => {
        const response = await axiosInstance.get(`/payroll/summary/${month}`);
        return response.data;
    },

    // Get payroll stats
    getPayrollStats: async (year = null) => {
        const response = await axiosInstance.get('/payroll/stats', {
            params: { year }
        });
        return response.data;
    },

    // Process payroll for payment
    processForPayment: async (payrollIds) => {
        const response = await axiosInstance.post('/payroll/process', { payrollIds });
        return response.data;
    },

    // Get salary structures
    getSalaryStructures: async () => {
        const response = await axiosInstance.get('/payroll/salary-structures');
        return response.data;
    },

    // Create salary structure
    createSalaryStructure: async (structureData) => {
        const response = await axiosInstance.post('/payroll/salary-structures', structureData);
        return response.data;
    },

    // Update salary structure
    updateSalaryStructure: async (id, structureData) => {
        const response = await axiosInstance.put(`/payroll/salary-structures/${id}`, structureData);
        return response.data;
    },

    // Delete salary structure
    deleteSalaryStructure: async (id) => {
        const response = await axiosInstance.delete(`/payroll/salary-structures/${id}`);
        return response.data;
    }
};