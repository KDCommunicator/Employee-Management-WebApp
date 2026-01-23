import { Calendar, CheckCircle, Clock, Edit, FileText, Plus, Search, Trash2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { leaveAPI } from '../../api/leave';
import { useAuth } from '../../contexts/AuthContext';

import DataTable from '../shared/DataTable';

const LeaveManagement = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [leaveRequests, setLeaveRequests] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedType, setSelectedType] = useState('all');

    const leaveTypes = [
        { id: 'SICK', label: 'Sick Leave', color: 'bg-red-100 text-red-800' },
        { id: 'ANNUAL', label: 'Annual Leave', color: 'bg-blue-100 text-blue-800' },
        { id: 'CASUAL', label: 'Casual Leave', color: 'bg-green-100 text-green-800' },
        { id: 'MATERNITY', label: 'Maternity Leave', color: 'bg-pink-100 text-pink-800' },
        { id: 'PATERNITY', label: 'Paternity Leave', color: 'bg-purple-100 text-purple-800' },
        { id: 'UNPAID', label: 'Unpaid Leave', color: 'bg-gray-100 text-gray-800' },
    ];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [leavesData, employeesData] = await Promise.all([
                user?.role === 'ADMIN' ? leaveAPI.getAll() : leaveAPI.getEmployeeLeaves(user.employeeId),
                user?.role === 'ADMIN' ? employeesAPI.getAll() : Promise.resolve([])
            ]);
            setLeaveRequests(Array.isArray(leavesData) ? leavesData : []);
            setEmployees(Array.isArray(employeesData) ? employeesData : []);
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.message || 'Failed to load leave requests. Please ensure the backend server is running.');
            setLeaveRequests([]);
        } finally {
            setLoading(false);
        }
    };

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        return employee ? `${employee.firstName} ${employee.lastName}` : employeeId;
    };

    const getEmployeeDepartment = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        return employee?.department || 'N/A';
    };

    const getStatusBadge = (status) => {
        const config = {
            'APPROVED': { color: 'bg-green-100 text-green-800', icon: CheckCircle },
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
            'REJECTED': { color: 'bg-red-100 text-red-800', icon: XCircle },
        };
        const Icon = config[status]?.icon || Clock;
        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                <Icon className="h-4 w-4 mr-1" />
                {status}
            </span>
        );
    };

    const getLeaveType = (type) => {
        const typeConfig = leaveTypes.find(t => t.id === type);
        return typeConfig || { label: type, color: 'bg-gray-100 text-gray-800' };
    };

    const filteredRequests = leaveRequests.filter(request => {
        const employeeName = getEmployeeName(request.employeeId);
        const matchesSearch =
            employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            request.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            request.leaveType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            request.reason?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = selectedStatus === 'all' || request.status === selectedStatus;
        const matchesType = selectedType === 'all' || request.leaveType === selectedType;
        return matchesSearch && matchesStatus && matchesType;
    });

    const handleApprove = async (id) => {
        try {
            await leaveAPI.approve(id);
            fetchData(); // Refresh data
        } catch (error) {
            console.error('Error approving leave:', error);
            alert('Failed to approve leave request: ' + error.message);
        }
    };

    const handleReject = async (id) => {
        try {
            await leaveAPI.reject(id);
            fetchData(); // Refresh data
        } catch (error) {
            console.error('Error rejecting leave:', error);
            alert('Failed to reject leave request: ' + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this leave request?')) {
            try {
                await leaveAPI.delete(id);
                fetchData(); // Refresh data
            } catch (error) {
                console.error('Error deleting leave:', error);
                alert('Failed to delete leave request: ' + error.message);
            }
        }
    };

    const columns = [
        ...(user?.role === 'ADMIN' ? [{
            field: 'employee',
            header: 'Employee',
            sortable: true,
            render: (_, request) => (
                <div>
                    <div className="font-medium text-gray-900">{getEmployeeName(request.employeeId)}</div>
                    <div className="text-sm text-gray-500">{request.employeeId}</div>
                    <div className="text-xs text-gray-400">{getEmployeeDepartment(request.employeeId)}</div>
                </div>
            )
        }] : []),
        {
            field: 'leaveType',
            header: 'Leave Type',
            sortable: true,
            render: (value) => {
                const typeConfig = getLeaveType(value);
                return (
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${typeConfig.color}`}>
                        {typeConfig.label}
                    </span>
                );
            }
        },
        {
            field: 'duration',
            header: 'Duration',
            sortable: true,
            render: (_, request) => (
                <div className="flex items-center">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    <div>
                        <div className="text-sm text-gray-900">
                            {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-500">{request.days || 'N/A'} days</div>
                    </div>
                </div>
            )
        },
        {
            field: 'reason',
            header: 'Reason',
            sortable: true,
            render: (value, request) => (
                <>
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                        {value || 'No reason provided'}
                    </div>
                    <div className="text-xs text-gray-500">
                        Applied on {request.appliedOn ? new Date(request.appliedOn).toLocaleDateString() : 'N/A'}
                    </div>
                </>
            )
        },
        {
            field: 'status',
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
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm max-w-2xl mx-auto my-12">
                <div className="text-red-500 mb-4">
                    <XCircle className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Error Loading Leave Requests</h3>
                <p className="text-gray-600 mb-8">{error}</p>
                <button
                    onClick={fetchData}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">
                    {user?.role === 'ADMIN' ? 'Leave Management' : 'My Leave Requests'}
                </h1>
                <p className="text-gray-600">
                    {user?.role === 'ADMIN'
                        ? 'Manage employee leave requests and approvals'
                        : 'Track and manage your personal leave applications'}
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-3 bg-blue-100 rounded-lg mr-4">
                            <FileText className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">
                                {user?.role === 'ADMIN' ? 'Total Requests' : 'My Requests'}
                            </p>
                            <p className="text-2xl font-bold text-gray-800">{leaveRequests.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-3 bg-green-100 rounded-lg mr-4">
                            <CheckCircle className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Approved</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {leaveRequests.filter(r => r.status === 'APPROVED').length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-3 bg-yellow-100 rounded-lg mr-4">
                            <Clock className="h-6 w-6 text-yellow-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Pending</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {leaveRequests.filter(r => r.status === 'PENDING').length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-3 bg-red-100 rounded-lg mr-4">
                            <XCircle className="h-6 w-6 text-red-600" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600">Rejected</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {leaveRequests.filter(r => r.status === 'REJECTED').length}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Search className="h-4 w-4 inline mr-1" />
                            Search
                        </label>
                        <input
                            type="text"
                            placeholder={user?.role === 'ADMIN' ? "Search by employee name or ID..." : "Search by leave type or reason..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="APPROVED">Approved</option>
                            <option value="REJECTED">Rejected</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Leave Type</label>
                        <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Types</option>
                            {leaveTypes.map(type => (
                                <option key={type.id} value={type.id}>{type.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={fetchData}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center mr-2"
                        >
                            Refresh
                        </button>
                        {user?.role !== 'ADMIN' && (
                            <button
                                onClick={() => navigate('new')}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                New Leave
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Leave Requests Table */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <DataTable
                    columns={columns}
                    data={filteredRequests}
                    loading={loading}
                    itemsPerPage={10}
                    totalPages={Math.ceil(filteredRequests.length / 10)}
                    rowActions={(request) => (
                        <div className="flex space-x-2">
                            {user?.role === 'ADMIN' && request.status === 'PENDING' && (
                                <>
                                    <button
                                        onClick={() => handleApprove(request.id)}
                                        className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg"
                                        title="Approve"
                                    >
                                        <CheckCircle className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => handleReject(request.id)}
                                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg"
                                        title="Reject"
                                    >
                                        <XCircle className="h-5 w-5" />
                                    </button>
                                </>
                            )}
                            <button
                                onClick={() => navigate(`detail/${request.id}`)}
                                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg"
                                title="View Details"
                            >
                                <FileText className="h-5 w-5" />
                            </button>
                            {user?.employeeId === request.employeeId && request.status === 'PENDING' && (
                                <>
                                    <button
                                        onClick={() => navigate(`edit/${request.id}`)}
                                        className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg"
                                        title="Edit"
                                    >
                                        <Edit className="h-5 w-5" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(request.id)}
                                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    emptyMessage="No leave requests found."
                />
            </div>

            {/* Quick Info */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
                <div className="flex items-start">
                    <div className="p-3 bg-blue-100 rounded-lg mr-4">
                        <Calendar className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-blue-800 mb-2">Leave Policy Information</h3>
                        <ul className="text-blue-700 space-y-1">
                            <li>• Sick Leave: 12 days per year with medical certificate</li>
                            <li>• Annual Leave: 20 days per year (accrued monthly)</li>
                            <li>• Casual Leave: 6 days per year (minimum 2 days notice)</li>
                            <li>• Maternity Leave: 90 days (with medical documentation)</li>
                            <li>• Paternity Leave: 5 days (within 30 days of child's birth)</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LeaveManagement;