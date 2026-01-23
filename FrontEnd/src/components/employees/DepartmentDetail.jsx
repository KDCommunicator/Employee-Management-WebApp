import {
    AlertCircle,
    Building,
    ChevronLeft,
    DollarSign,
    Edit,
    Mail,
    MapPin,
    Phone,
    Plus,
    TrendingUp,
    User,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { departmentsAPI } from '../../api/departments';
import { employeesAPI } from '../../api/employees';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';


const DepartmentDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user: currentUser } = useAuth();
    const isAdmin = currentUser?.role === 'ADMIN';
    const [department, setDepartment] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [allEmployees, setAllEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAddMember, setShowAddMember] = useState(false);
    const [selectedEmployeeToAdd, setSelectedEmployeeToAdd] = useState('');
    const [showEditManager, setShowEditManager] = useState(false);
    const [selectedManagerId, setSelectedManagerId] = useState('');

    useEffect(() => {
        fetchDepartmentData();
    }, [id]);

    const fetchDepartmentData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [deptData, employeesData] = await Promise.all([
                departmentsAPI.getById(id),
                employeesAPI.getAll()
            ]);

            setDepartment(deptData);
            setAllEmployees(employeesData);

            // Filter employees by department
            const deptEmployees = Array.isArray(employeesData)
                ? employeesData.filter(emp => emp.departmentId === parseInt(id) || emp.department === deptData.name)
                : [];
            setEmployees(deptEmployees);
        } catch (error) {
            console.error('Error fetching department data:', error);
            setError(error.message || 'Failed to load department details.');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            'ACTIVE': { color: 'bg-green-100 text-green-800', label: 'Active' },
            'INACTIVE': { color: 'bg-red-100 text-red-800', label: 'Inactive' },
            'MERGED': { color: 'bg-purple-100 text-purple-800', label: 'Merged' },
            'ARCHIVED': { color: 'bg-gray-100 text-gray-800', label: 'Archived' }
        };

        return (
            <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[status]?.label || status}
            </span>
        );
    };

    const formatCurrency = (amount) => {
        if (!amount) return 'N/A';
        try {
            return new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }).format(parseFloat(amount));
        } catch (error) {
            return amount;
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getManagerInfo = () => {
        if (!department?.managerId) return null;
        return allEmployees.find(emp => emp.employeeId === department.managerId || emp.id === department.managerId);
    };


    const handleAddMember = async () => {
        if (!selectedEmployeeToAdd) return;

        try {
            const empToUpdate = allEmployees.find(e => e.employeeId === selectedEmployeeToAdd);
            if (!empToUpdate) return;

            const updatedData = {
                ...empToUpdate,
                departmentId: parseInt(id),
                department: department.name
            };

            await employeesAPI.updateByEmployeeId(selectedEmployeeToAdd, updatedData);
            setShowAddMember(false);
            setSelectedEmployeeToAdd('');
            fetchDepartmentData();
        } catch (error) {
            console.error('Error adding member:', error);
            alert('Failed to add member: ' + error.message);
        }
    };

    const handleRemoveMember = async (employeeId) => {
        if (!window.confirm('Are you sure you want to remove this employee from the department?')) return;

        try {
            const empToUpdate = employees.find(e => e.employeeId === employeeId);
            if (!empToUpdate) return;

            const updatedData = {
                ...empToUpdate,
                departmentId: null,
                department: 'Unassigned'
            };

            await employeesAPI.updateByEmployeeId(employeeId, updatedData);
            fetchDepartmentData();
        } catch (error) {
            console.error('Error removing member:', error);
            alert('Failed to remove member: ' + error.message);
        }
    };

    const handleUpdateManager = async () => {
        try {
            const updatedDept = {
                ...department,
                managerId: selectedManagerId || null
            };

            await departmentsAPI.update(id, updatedDept);
            setShowEditManager(false);
            setSelectedManagerId('');
            fetchDepartmentData();
        } catch (error) {
            console.error('Error updating manager:', error);
            alert('Failed to update manager: ' + error.message);
        }
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (error) {
        return (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm max-w-2xl mx-auto my-12">
                <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-2">Error Loading Details</h3>
                <p className="text-gray-600 mb-8">{error}</p>
                <div className="flex justify-center space-x-4">
                    <button
                        onClick={fetchDepartmentData}
                        className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                        Try Again
                    </button>
                    <button
                        onClick={() => navigate('/employees/departments')}
                        className="px-8 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                    >
                        Back to Departments
                    </button>
                </div>
            </div>
        );
    }

    if (!department) {
        return (
            <div className="text-center py-12">
                <Building className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">Department not found</h3>
                <p className="text-gray-500 mb-6">The requested department does not exist.</p>
                <button
                    onClick={() => navigate('/employees/departments')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center mx-auto"
                >
                    <ChevronLeft className="h-5 w-5 mr-2" />
                    Back to Departments
                </button>
            </div>
        );
    }

    const manager = getManagerInfo();
    const activeEmployees = employees.filter(emp => emp.status === 'ACTIVE');
    const avgSalary = employees.length > 0
        ? employees.reduce((sum, emp) => sum + (parseFloat(emp.salary) || 0), 0) / employees.length
        : 0;

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center">
                        <button
                            onClick={() => navigate('/employees/departments')}
                            className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Department Details</h1>
                            <p className="text-gray-600">Complete information and team overview</p>
                        </div>
                    </div>

                    <div className="flex space-x-3">

                        <Link
                            to={`/employees/departments/${id}/edit`}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center"
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                        </Link>
                    </div>
                </div>

                {/* Department Header Card */}
                <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div className="flex items-center mb-4 md:mb-0">
                            <div className="h-20 w-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mr-6">
                                <Building className="h-10 w-10 text-blue-600" />
                            </div>

                            <div>
                                <div className="flex items-center mb-2">
                                    <h2 className="text-2xl font-bold text-gray-800">{department.name}</h2>
                                    <span className="ml-3">{getStatusBadge(department.status)}</span>
                                </div>
                                <p className="text-lg text-gray-600 mb-2">Code: {department.code}</p>
                                {department.location && (
                                    <div className="flex items-center text-gray-500">
                                        <MapPin className="h-4 w-4 mr-2" />
                                        {department.location}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div className="text-center">
                                <div className="text-2xl font-bold text-blue-600">{employees.length}</div>
                                <div className="text-sm text-gray-600">Total Staff</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-green-600">{activeEmployees.length}</div>
                                <div className="text-sm text-gray-600">Active</div>
                            </div>
                            <div className="text-center">
                                <div className="text-2xl font-bold text-purple-600">{formatCurrency(avgSalary)}</div>
                                <div className="text-sm text-gray-600">Avg. Salary</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Department Information */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Building className="h-5 w-5 mr-2 text-blue-600" />
                            Department Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Department Name</label>
                                    <p className="text-gray-800">{department.name}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Department Code</label>
                                    <p className="text-gray-800 font-mono">{department.code}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Location</label>
                                    <p className="text-gray-800">{department.location || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                                    <div className="mt-1">{getStatusBadge(department.status)}</div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Created Date</label>
                                    <p className="text-gray-800">{formatDate(department.createdAt)}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Last Updated</label>
                                    <p className="text-gray-800">{formatDate(department.updatedAt)}</p>
                                </div>
                            </div>
                        </div>

                        {department.description && (
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <label className="block text-sm font-medium text-gray-500 mb-2">Description</label>
                                <p className="text-gray-800">{department.description}</p>
                            </div>
                        )}
                    </div>

                    {/* Budget Information */}
                    {department.budget && (
                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <DollarSign className="h-5 w-5 mr-2 text-blue-600" />
                                Budget Information
                            </h3>
                            <div className="bg-blue-50 rounded-lg p-4">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-sm font-medium text-blue-700">Annual Budget</span>
                                    <span className="text-2xl font-bold text-blue-800">{formatCurrency(department.budget)}</span>
                                </div>
                                <div className="flex justify-between items-center text-sm text-blue-600">
                                    <span>Total Payroll</span>
                                    <span className="font-semibold">{formatCurrency(employees.reduce((sum, emp) => sum + (parseFloat(emp.salary) || 0), 0))}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Team Members */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                                <Users className="h-5 w-5 mr-2 text-blue-600" />
                                Team Members ({employees.length})
                            </h3>
                            <Link
                                to={`/employees?department=${department.name}`}
                                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                            >
                                View All →
                            </Link>
                        </div>

                        {employees.length > 0 ? (
                            <div className="space-y-3">
                                {employees.slice(0, 5).map((employee) => (
                                    <div
                                        key={employee.id || employee.employeeId}
                                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                                    >
                                        <Link
                                            to={`/employees/${employee.employeeId}`}
                                            className="flex items-center flex-1"
                                        >
                                            <div className="h-10 w-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mr-3">
                                                <span className="text-sm font-bold text-blue-600">
                                                    {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                                </span>
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-800">{employee.firstName} {employee.lastName}</p>
                                                <p className="text-sm text-gray-600">{employee.jobTitle}</p>
                                            </div>
                                        </Link>
                                        <div className="flex items-center space-x-3">
                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${employee.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {employee.status}
                                            </span>
                                            {isAdmin && (
                                                <button
                                                    onClick={() => handleRemoveMember(employee.employeeId)}
                                                    className="p-1 px-2 text-red-600 hover:bg-red-50 rounded border border-red-100 text-xs font-bold"
                                                    title="Remove from department"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {employees.length > 5 && (
                                    <div className="text-center pt-2">
                                        <Link
                                            to={`/employees?department=${department.name}`}
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                        >
                                            View {employees.length - 5} more employees →
                                        </Link>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <Users className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                                <p className="text-gray-500">No employees in this department yet.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                    {/* Manager Information */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-800">Department Manager</h3>
                            {isAdmin && !showEditManager && (
                                <button
                                    onClick={() => {
                                        setShowEditManager(true);
                                        setSelectedManagerId(department?.managerId || '');
                                    }}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                                >
                                    {manager ? 'Change' : 'Assign'}
                                </button>
                            )}
                        </div>

                        {isAdmin && showEditManager ? (
                            <div className="space-y-3">
                                <select
                                    value={selectedManagerId}
                                    onChange={(e) => setSelectedManagerId(e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                >
                                    <option value="">No Manager Assigned</option>
                                    {allEmployees.map(emp => (
                                        <option key={emp.employeeId} value={emp.employeeId}>
                                            {emp.firstName} {emp.lastName} ({emp.employeeId})
                                        </option>
                                    ))}
                                </select>
                                <div className="flex space-x-2">
                                    <button
                                        onClick={handleUpdateManager}
                                        className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium"
                                    >
                                        Save
                                    </button>
                                    <button
                                        onClick={() => setShowEditManager(false)}
                                        className="flex-1 px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : manager ? (
                            <div className="relative group">
                                <Link
                                    to={`/employees/${manager.employeeId}`}
                                    className="block hover:bg-gray-50 rounded-lg p-3 transition-colors duration-200"
                                >
                                    <div className="flex items-center mb-3">
                                        <div className="h-12 w-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center mr-3">
                                            <span className="text-lg font-bold text-blue-600">
                                                {manager.firstName?.charAt(0)}{manager.lastName?.charAt(0)}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800">{manager.firstName} {manager.lastName}</p>
                                            <p className="text-sm text-gray-600">{manager.jobTitle}</p>
                                        </div>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        {manager.email && (
                                            <div className="flex items-center text-gray-600">
                                                <Mail className="h-4 w-4 mr-2" />
                                                {manager.email}
                                            </div>
                                        )}
                                        {manager.phone && (
                                            <div className="flex items-center text-gray-600">
                                                <Phone className="h-4 w-4 mr-2" />
                                                {manager.phone}
                                            </div>
                                        )}
                                    </div>
                                </Link>
                                {isAdmin && (
                                    <button
                                        onClick={() => {
                                            if (window.confirm('Are you sure you want to remove the manager?')) {
                                                setSelectedManagerId('');
                                                handleUpdateManager();
                                            }
                                        }}
                                        className="absolute top-2 right-2 p-1 text-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-50 rounded"
                                        title="Remove Manager"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                                <p className="text-sm text-gray-500">No manager assigned</p>
                            </div>
                        )}
                    </div>

                    {/* Department Statistics */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
                            Statistics
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                                <span className="text-sm text-gray-600">Total Employees</span>
                                <span className="font-semibold text-gray-800">{employees.length}</span>
                            </div>
                            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                                <span className="text-sm text-gray-600">Active Employees</span>
                                <span className="font-semibold text-green-600">{activeEmployees.length}</span>
                            </div>
                            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                                <span className="text-sm text-gray-600">Inactive Employees</span>
                                <span className="font-semibold text-red-600">{employees.length - activeEmployees.length}</span>
                            </div>
                            <div className="flex justify-between items-center pb-3 border-b border-gray-200">
                                <span className="text-sm text-gray-600">Average Salary</span>
                                <span className="font-semibold text-gray-800">{formatCurrency(avgSalary)}</span>
                            </div>
                            {department.budget && (
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Budget Utilization</span>
                                    <span className="font-semibold text-gray-800">
                                        {((employees.reduce((sum, emp) => sum + (parseFloat(emp.salary) || 0), 0) / department.budget) * 100).toFixed(1)}%
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            {isAdmin && (
                                <div className="space-y-3">
                                    {!showAddMember ? (
                                        <button
                                            onClick={() => setShowAddMember(true)}
                                            className="w-full flex items-center justify-between p-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors duration-200"
                                        >
                                            <div className="flex items-center">
                                                <User className="h-5 w-5 mr-3" />
                                                <span>Add Member</span>
                                            </div>
                                            <Plus className="h-4 w-4" />
                                        </button>
                                    ) : (
                                        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">Select Employee</label>
                                            <select
                                                value={selectedEmployeeToAdd}
                                                onChange={(e) => setSelectedEmployeeToAdd(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3"
                                            >
                                                <option value="">Choose an employee...</option>
                                                {allEmployees
                                                    .filter(emp => emp.departmentId !== parseInt(id) && emp.department !== department.name)
                                                    .map(emp => (
                                                        <option key={emp.employeeId} value={emp.employeeId}>
                                                            {emp.firstName} {emp.lastName} ({emp.employeeId})
                                                        </option>
                                                    ))
                                                }
                                            </select>
                                            <div className="flex space-x-2">
                                                <button
                                                    onClick={handleAddMember}
                                                    disabled={!selectedEmployeeToAdd}
                                                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
                                                >
                                                    Add
                                                </button>
                                                <button
                                                    onClick={() => setShowAddMember(false)}
                                                    className="flex-1 px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            <Link
                                to={`/employees?department=${department.name}`}
                                className="flex items-center justify-between p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors duration-200"
                            >
                                <div className="flex items-center">
                                    <Users className="h-5 w-5 mr-3" />
                                    <span>View All Staff</span>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DepartmentDetail;
