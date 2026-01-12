import {
    Building,
    Calendar,
    ChevronRight,
    Edit,
    Eye,
    Home,
    MoreVertical,
    Plus,
    Trash2,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { departmentsAPI } from '../../api/departments';
import { employeesAPI } from '../../api/employees';
import LoadingSpinner from '../common/LoadingSpinner';

const Department = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [employees, setEmployees] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [deptData, empData] = await Promise.all([
                departmentsAPI.getAll(),
                employeesAPI.getAll()
            ]);

            // Ensure departments is always an array
            let departmentsArray = [];

            if (Array.isArray(deptData)) {
                departmentsArray = deptData;
            } else if (deptData && Array.isArray(deptData.departments)) {
                departmentsArray = deptData.departments;
            } else if (deptData && Array.isArray(deptData.content)) {
                departmentsArray = deptData.content;
            } else if (deptData && typeof deptData === 'object') {
                // If it's a single department object, wrap in array
                departmentsArray = [deptData];
            }

            setDepartments(departmentsArray);

            // Ensure employees is always an array
            let employeesArray = [];

            if (Array.isArray(empData)) {
                employeesArray = empData;
            } else if (empData && Array.isArray(empData.employees)) {
                employeesArray = empData.employees;
            } else if (empData && Array.isArray(empData.content)) {
                employeesArray = empData.content;
            } else if (empData && typeof empData === 'object') {
                employeesArray = [empData];
            }

            setEmployees(employeesArray);
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.message || 'Failed to load data');
            setDepartments([]); // Set to empty array on error
            setEmployees([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this department? This action cannot be undone.')) {
            try {
                await departmentsAPI.delete(id);
                setDepartments(departments.filter(dept => dept.id !== id));
            } catch (error) {
                console.error('Error deleting department:', error);
                alert('Failed to delete department: ' + error.message);
            }
        }
    };


    // Safe filtering - ensure departments is treated as array
    const filteredDepartments = Array.isArray(departments) ? departments.filter(dept => {
        if (!dept) return false;

        // Safely access properties
        const name = dept.name || '';
        const code = dept.code || '';

        const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            code.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = selectedStatus === 'all' || dept.status === selectedStatus;

        return matchesSearch && matchesStatus;
    }) : [];

    const getEmployeeCount = (departmentId) => {
        if (!Array.isArray(employees)) return 0;
        return employees.filter(emp => emp.departmentId === departmentId).length;
    };

    const getManagerName = (managerId) => {
        if (!Array.isArray(employees)) return 'Not assigned';
        const manager = employees.find(emp => emp.id === managerId);
        return manager ? `${manager.firstName} ${manager.lastName}` : 'Not assigned';
    };

    const getStatusBadge = (status) => {
        const config = {
            'ACTIVE': { color: 'bg-green-100 text-green-800', label: 'Active' },
            'INACTIVE': { color: 'bg-red-100 text-red-800', label: 'Inactive' },
            'MERGED': { color: 'bg-purple-100 text-purple-800', label: 'Merged' },
            'ARCHIVED': { color: 'bg-gray-100 text-gray-800', label: 'Archived' }
        };

        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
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

    if (loading) {
        return <LoadingSpinner />;
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="text-red-500 mb-4">
                    <Building className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Departments</h3>
                <p className="text-gray-500 mb-4">{error}</p>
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
            {/* Header with breadcrumb */}
            <div className="mb-6">
                <nav className="flex mb-4" aria-label="Breadcrumb">
                    <ol className="inline-flex items-center space-x-1 md:space-x-3">
                        <li className="inline-flex items-center">
                            <Link to="/employees" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                                <Home className="h-4 w-4 mr-2" />
                                Employees
                            </Link>
                        </li>
                        <li>
                            <div className="flex items-center">
                                <ChevronRight className="h-4 w-4 text-gray-400" />
                                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Departments</span>
                            </div>
                        </li>
                    </ol>
                </nav>

                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Departments</h1>
                        <p className="text-gray-600">Manage organizational departments and teams</p>
                    </div>
                    <Link
                        to="/employees/departments/new"
                        className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center no-underline text-white hover:text-white"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Add Department
                    </Link>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Building className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Total Departments</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(departments) ? departments.length : 0}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Users className="h-6 w-6 text-green-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Total Employees</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(employees) ? employees.length : 0}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Building className="h-6 w-6 text-purple-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Active Departments</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(departments)
                                    ? departments.filter(d => d.status === 'ACTIVE').length
                                    : 0
                                }
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-orange-100 rounded-lg">
                            <Calendar className="h-6 w-6 text-orange-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Avg. Department Size</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(departments) && Array.isArray(employees) && departments.length > 0
                                    ? Math.round(employees.length / departments.length)
                                    : 0
                                }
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
                            Search Departments
                        </label>
                        <input
                            type="text"
                            placeholder="Search by name or code..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Status
                        </label>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="ARCHIVED">Archived</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={fetchData}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                        >
                            Refresh
                        </button>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="mb-6">
                <p className="text-gray-600">
                    Showing <span className="font-semibold">{filteredDepartments.length}</span> of{' '}
                    <span className="font-semibold">{Array.isArray(departments) ? departments.length : 0}</span> departments
                </p>
            </div>

            {/* Departments Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDepartments.map((department) => (
                    <div key={department.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                                        {department.name}
                                    </h3>
                                    <p className="text-sm text-gray-500">Code: {department.code}</p>
                                </div>
                                <div className="flex items-center space-x-2">
                                    {getStatusBadge(department.status)}
                                    <button className="p-1 text-gray-400 hover:text-gray-600">
                                        <MoreVertical className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="mb-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center text-gray-600">
                                        <Users className="h-4 w-4 mr-2" />
                                        <span className="text-sm">Team Size</span>
                                    </div>
                                    <span className="font-semibold text-gray-800">
                                        {getEmployeeCount(department.id)} employees
                                    </span>
                                </div>

                                {department.managerId && (
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm text-gray-600">Manager</span>
                                        <span className="text-sm font-medium text-gray-800">
                                            {getManagerName(department.managerId)}
                                        </span>
                                    </div>
                                )}

                                {department.location && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Location</span>
                                        <span className="text-sm font-medium text-gray-800">
                                            {department.location}
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Description */}
                            {department.description && (
                                <div className="mb-6">
                                    <p className="text-sm text-gray-600 line-clamp-2">
                                        {department.description}
                                    </p>
                                </div>
                            )}

                            {/* Budget */}
                            {department.budget && (
                                <div className="mb-6 p-3 bg-blue-50 rounded-lg">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-blue-700">Annual Budget</span>
                                        <span className="text-lg font-bold text-blue-800">
                                            {formatCurrency(department.budget)}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                <div className="flex space-x-2">
                                    <Link
                                        to={`/employees/departments/${department.id}`}
                                        className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                                        title="View Details"
                                    >
                                        <Eye className="h-5 w-5" />
                                    </Link>
                                    <Link
                                        to={`/employees/departments/${department.id}/edit`}
                                        className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors duration-200"
                                        title="Edit"
                                    >
                                        <Edit className="h-5 w-5" />
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(department.id)}
                                        className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </button>
                                </div>

                                <Link
                                    to={`/employees?department=${department.id}`}
                                    className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    View Team →
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredDepartments.length === 0 && Array.isArray(departments) && departments.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <Building className="h-16 w-16 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No departments found</h3>
                    <p className="text-gray-500 mb-6">Create your first department to organize your teams.</p>
                    <Link
                        to="/employees/departments/new"
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 no-underline inline-block text-white hover:text-white"
                    >
                        Add Department
                    </Link>
                </div>
            )}

            {filteredDepartments.length === 0 && Array.isArray(departments) && departments.length > 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <Building className="h-16 w-16 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No matching departments</h3>
                    <p className="text-gray-500 mb-6">Try adjusting your search filters.</p>
                    <button
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedStatus('all');
                        }}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                        Clear Filters
                    </button>
                </div>
            )}

        </div>
    );
};

export default Department;