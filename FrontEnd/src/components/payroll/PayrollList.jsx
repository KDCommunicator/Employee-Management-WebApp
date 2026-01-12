import {
    AlertCircle,
    CheckCircle,
    Clock,
    DollarSign,
    Eye,
    Filter,
    XCircle
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { payrollAPI } from '../../api/payroll';
import DataTable from '../shared/DataTable';

const PayrollList = () => {
    const [payrolls, setPayrolls] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        month: new Date().toISOString().slice(0, 7), // Current YYYY-MM
        employeeId: 'all',
        status: 'all'
    });

    useEffect(() => {
        fetchData();
    }, [filters.month]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            // Fetch payrolls
            const payrollData = await payrollAPI.getAll(filters.month, filters.employeeId !== 'all' ? filters.employeeId : null);
            setPayrolls(Array.isArray(payrollData) ? payrollData : []);

            // Fetch employees for filter
            const employeeData = await employeesAPI.getAll();
            setEmployees(Array.isArray(employeeData) ? employeeData : []);
        } catch (error) {
            console.error('Error fetching payroll data:', error);
            setError(error.message || 'Failed to fetch payroll information.');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', icon: <Clock className="h-3 w-3" /> },
            'PROCESSED': { color: 'bg-blue-100 text-blue-800', icon: <Clock className="h-3 w-3" /> },
            'PAID': { color: 'bg-green-100 text-green-800', icon: <CheckCircle className="h-3 w-3" /> },
            'FAILED': { color: 'bg-red-100 text-red-800', icon: <XCircle className="h-3 w-3" /> },
        };

        const config = statusConfig[status] || { color: 'bg-gray-100 text-gray-800', icon: null };

        return (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
                {config.icon && <span className="mr-1">{config.icon}</span>}
                {status}
            </span>
        );
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount || 0);
    };

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        return employee ? `${employee.firstName} ${employee.lastName}` : employeeId;
    };

    const filteredPayrolls = payrolls.filter(payroll => {
        if (filters.employeeId !== 'all' && payroll.employeeId !== filters.employeeId) return false;
        if (filters.status !== 'all' && payroll.payrollStatus !== filters.status) return false;
        return true;
    });

    const handleGeneratePayroll = async () => {
        try {
            setLoading(true);
            await payrollAPI.generate(filters.month);
            fetchData(); // Refresh list
        } catch (error) {
            console.error('Error generating payroll:', error);
            alert('Failed to generate payroll');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsPaid = async (payroll) => {
        if (!window.confirm(`Mark payroll for ${getEmployeeName(payroll.employeeId)} as PAID?`)) {
            return;
        }

        try {
            // Optimistic update
            const updatedPayrolls = payrolls.map(p =>
                p.id === payroll.id ? { ...p, payrollStatus: 'PAID' } : p
            );
            setPayrolls(updatedPayrolls);

            await payrollAPI.updateStatus(payroll.id, 'PAID');
            // No need to refetch if successful, as we optimistic updated
        } catch (error) {
            console.error('Error updating status:', error);
            // Revert on failure
            fetchData();
            alert('Failed to update status');
        }
    };

    const columns = [
        {
            field: 'employee',
            header: 'Employee',
            sortable: true,
            render: (_, payroll) => (
                <div className="flex items-center">
                    <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">
                            {getEmployeeName(payroll.employeeId).charAt(0)}
                        </span>
                    </div>
                    <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                            {getEmployeeName(payroll.employeeId)}
                        </div>
                        <div className="text-sm text-gray-500">{payroll.employeeId}</div>
                    </div>
                </div>
            )
        },
        {
            field: 'period',
            header: 'Period',
            sortable: true,
            render: (_, payroll) => (
                <>
                    <div className="text-sm text-gray-900">{payroll.payMonth}</div>
                    <div className="text-sm text-gray-500">
                        {payroll.paymentDate ? new Date(payroll.paymentDate).toLocaleDateString() : 'Not paid'}
                    </div>
                </>
            )
        },
        {
            field: 'totalEarnings',
            header: 'Earnings',
            sortable: true,
            render: (value) => (
                <div className="text-sm text-gray-900">{formatCurrency(value)}</div>
            )
        },
        {
            field: 'totalDeductions',
            header: 'Deductions',
            sortable: true,
            render: (value) => (
                <div className="text-sm text-gray-900">{formatCurrency(value)}</div>
            )
        },
        {
            field: 'netSalary',
            header: 'Net Salary',
            sortable: true,
            render: (value) => (
                <div className="text-sm font-semibold text-gray-900">{formatCurrency(value)}</div>
            )
        },
        {
            field: 'payrollStatus',
            header: 'Status',
            sortable: true,
            render: (value) => getStatusBadge(value)
        }
    ];

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                <div className="text-red-500 mb-4">
                    <AlertCircle className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Payroll</h3>
                <p className="text-gray-500 mb-6">{error}</p>
                <button
                    onClick={fetchData}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Payroll Management</h1>
                    <p className="text-gray-600">Manage employee payroll and payments</p>
                </div>
                <div className="flex space-x-3 mt-4 md:mt-0">
                    <Link
                        to="/payroll/generate"
                        className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center"
                    >
                        <DollarSign className="h-5 w-5 mr-2" />
                        Generate Payroll
                    </Link>
                    <Link
                        to="/payroll/new"
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                        <DollarSign className="h-5 w-5 mr-2" />
                        Add Manual Entry
                    </Link>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Month
                        </label>
                        <input
                            type="month"
                            value={filters.month}
                            onChange={(e) => setFilters({ ...filters, month: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Employee
                        </label>
                        <select
                            value={filters.employeeId}
                            onChange={(e) => setFilters({ ...filters, employeeId: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Employees</option>
                            {employees.map(emp => (
                                <option key={emp.employeeId} value={emp.employeeId}>
                                    {emp.firstName} {emp.lastName}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="PROCESSED">Processed</option>
                            <option value="PAID">Paid</option>
                            <option value="FAILED">Failed</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={fetchData}
                            className="w-full px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                        >
                            <Filter className="h-5 w-5 mr-2" />
                            Apply Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <DollarSign className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Total Payroll</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {formatCurrency(payrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0))}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Paid</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {payrolls.filter(p => p.payrollStatus === 'PAID').length}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Clock className="h-5 w-5 text-yellow-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Pending</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {payrolls.filter(p => p.payrollStatus === 'PENDING').length}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <XCircle className="h-5 w-5 text-red-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Failed</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {payrolls.filter(p => p.payrollStatus === 'FAILED').length}
                    </p>
                </div>
            </div>

            {/* Payroll List */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <DataTable
                    columns={columns}
                    data={filteredPayrolls}
                    loading={loading}
                    itemsPerPage={10}
                    totalPages={Math.ceil(filteredPayrolls.length / 10)}
                    rowActions={(payroll) => (
                        <div className="flex space-x-2">
                            <Link
                                to={`/payroll/${payroll.id}`}
                                className="text-blue-600 hover:text-blue-900 p-1"
                                title="View Details"
                            >
                                <Eye className="h-4 w-4" />
                            </Link>
                            {payroll.payrollStatus === 'PENDING' && (
                                <button
                                    onClick={() => handleMarkAsPaid(payroll)}
                                    className="text-purple-600 hover:text-purple-900 p-1"
                                    title="Mark as Paid"
                                >
                                    <CheckCircle className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    )}
                    emptyMessage="No payroll records found. Generate payroll for this month to get started."
                />
            </div>
        </div>
    );
};

export default PayrollList;