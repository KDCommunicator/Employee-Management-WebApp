import {
    Briefcase,
    ChevronRight,
    DollarSign,
    Edit,
    Eye,
    Filter,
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
import { positionsAPI } from '../../api/positions';
import LoadingSpinner from '../common/LoadingSpinner';

const Position = () => {
    const [positions, setPositions] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('all');
    const [selectedType, setSelectedType] = useState('all');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [posData, deptData, empData] = await Promise.all([
                positionsAPI.getAll(),
                departmentsAPI.getAll(),
                employeesAPI.getAll()
            ]);

            // Normalize positions data
            let positionsArray = [];
            if (Array.isArray(posData)) {
                positionsArray = posData;
            } else if (posData && Array.isArray(posData.positions)) {
                positionsArray = posData.positions;
            } else if (posData && Array.isArray(posData.content)) {
                positionsArray = posData.content;
            } else if (posData && typeof posData === 'object') {
                positionsArray = [posData];
            }
            setPositions(positionsArray);

            // Normalize departments data
            let departmentsArray = [];
            if (Array.isArray(deptData)) {
                departmentsArray = deptData;
            } else if (deptData && Array.isArray(deptData.departments)) {
                departmentsArray = deptData.departments;
            } else if (deptData && Array.isArray(deptData.content)) {
                departmentsArray = deptData.content;
            } else if (deptData && typeof deptData === 'object') {
                departmentsArray = [deptData];
            }
            setDepartments(departmentsArray);

            // Normalize employees data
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
            setPositions([]);
            setDepartments([]);
            setEmployees([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this position?')) {
            try {
                await positionsAPI.delete(id);
                setPositions(positions.filter(pos => pos.id !== id));
            } catch (error) {
                console.error('Error deleting position:', error);
                alert('Failed to delete position: ' + error.message);
            }
        }
    };


    // Safe filtering with array validation
    const filteredPositions = Array.isArray(positions) ? positions.filter(position => {
        if (!position) return false;

        // Safely access properties
        const title = position.title || '';
        const level = position.level || '';

        const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            level.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDepartment = selectedDepartment === 'all' || position.departmentId === selectedDepartment;
        const matchesType = selectedType === 'all' || position.employmentType === selectedType;

        return matchesSearch && matchesDepartment && matchesType;
    }) : [];

    const getDepartmentName = (departmentId) => {
        if (!Array.isArray(departments)) return 'Unknown Department';
        const dept = departments.find(d => d.id === departmentId);
        return dept ? dept.name : 'Unknown Department';
    };

    const getEmployeeCount = (positionTitle) => {
        if (!Array.isArray(employees)) return 0;
        return employees.filter(emp => emp.jobTitle === positionTitle).length;
    };

    const getEmploymentType = (type) => {
        switch (type) {
            case 'FULL_TIME': return { label: 'Full-time', color: 'bg-blue-100 text-blue-800' };
            case 'PART_TIME': return { label: 'Part-time', color: 'bg-purple-100 text-purple-800' };
            case 'CONTRACT': return { label: 'Contract', color: 'bg-orange-100 text-orange-800' };
            case 'INTERN': return { label: 'Intern', color: 'bg-pink-100 text-pink-800' };
            default: return { label: type, color: 'bg-gray-100 text-gray-800' };
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            'OPEN': { color: 'bg-green-100 text-green-800', label: 'Open' },
            'FILLED': { color: 'bg-blue-100 text-blue-800', label: 'Filled' },
            'ON_HOLD': { color: 'bg-yellow-100 text-yellow-800', label: 'On Hold' },
            'DRAFT': { color: 'bg-gray-100 text-gray-800', label: 'Draft' }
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
                    <Briefcase className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Positions</h3>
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

    const employmentTypes = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERN', 'FREELANCE'];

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
                                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Positions</span>
                            </div>
                        </li>
                    </ol>
                </nav>

                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Positions</h1>
                        <p className="text-gray-600">Manage job positions and openings</p>
                    </div>
                    <Link
                        to="/employees/positions/new"
                        className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center no-underline text-white hover:text-white"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Add Position
                    </Link>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Briefcase className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Total Positions</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(positions) ? positions.length : 0}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-green-100 rounded-lg">
                            <Briefcase className="h-6 w-6 text-green-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Open Positions</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(positions)
                                    ? positions.filter(p => p.status === 'OPEN').length
                                    : 0
                                }
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-purple-100 rounded-lg">
                            <Users className="h-6 w-6 text-purple-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Active Employees</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(employees)
                                    ? employees.filter(e => e.status === 'ACTIVE').length
                                    : 0
                                }
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <div className="p-2 bg-orange-100 rounded-lg">
                            <DollarSign className="h-6 w-6 text-orange-600" />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-600">Avg. Salary</p>
                            <p className="text-2xl font-bold text-gray-800">
                                {Array.isArray(positions) && positions.length > 0
                                    ? formatCurrency(
                                        positions.reduce((sum, pos) => {
                                            const min = parseFloat(pos.salaryRangeMin || 0);
                                            const max = parseFloat(pos.salaryRangeMax || 0);
                                            const avg = (min + max) / 2;
                                            return sum + avg;
                                        }, 0) / positions.length
                                    )
                                    : '$0'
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
                            Search Positions
                        </label>
                        <input
                            type="text"
                            placeholder="Search by title or level..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Department
                        </label>
                        <select
                            value={selectedDepartment}
                            onChange={(e) => setSelectedDepartment(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Departments</option>
                            {Array.isArray(departments) && departments.map(dept => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Employment Type
                        </label>
                        <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Types</option>
                            {employmentTypes.map(type => (
                                <option key={type} value={type}>{type.replace('_', ' ')}</option>
                            ))}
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
                    Showing <span className="font-semibold">{filteredPositions.length}</span> of{' '}
                    <span className="font-semibold">{Array.isArray(positions) ? positions.length : 0}</span> positions
                </p>
            </div>

            {/* Positions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPositions.map((position) => {
                    const typeConfig = getEmploymentType(position.employmentType);
                    const empCount = getEmployeeCount(position.title);

                    return (
                        <div key={position.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
                            <div className="p-6">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                                            {position.title}
                                        </h3>
                                        <p className="text-sm text-gray-500">{getDepartmentName(position.departmentId)}</p>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {getStatusBadge(position.status)}
                                        <button className="p-1 text-gray-400 hover:text-gray-600">
                                            <MoreVertical className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>

                                {/* Stats & Info */}
                                <div className="mb-4 space-y-3">
                                    {position.level && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Level</span>
                                            <span className="font-medium text-gray-800">{position.level}</span>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Type</span>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${typeConfig.color}`}>
                                            {typeConfig.label}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">Current Employees</span>
                                        <span className="font-medium text-gray-800">{empCount}</span>
                                    </div>

                                    {(position.salaryRangeMin || position.salaryRangeMax) && (
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Salary Range</span>
                                            <span className="font-medium text-gray-800">
                                                {position.salaryRangeMin && position.salaryRangeMax
                                                    ? `${formatCurrency(position.salaryRangeMin)} - ${formatCurrency(position.salaryRangeMax)}`
                                                    : position.salaryRangeMin
                                                        ? `From ${formatCurrency(position.salaryRangeMin)}`
                                                        : `Up to ${formatCurrency(position.salaryRangeMax)}`
                                                }
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                {position.description && (
                                    <div className="mb-6">
                                        <p className="text-sm text-gray-600 line-clamp-3">
                                            {position.description}
                                        </p>
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                    <div className="flex space-x-2">
                                        <Link
                                            to={`/employees/positions/${position.id}`}
                                            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                                            title="View Details"
                                        >
                                            <Eye className="h-5 w-5" />
                                        </Link>
                                        <Link
                                            to={`/employees/positions/${position.id}/edit`}
                                            className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors duration-200"
                                            title="Edit"
                                        >
                                            <Edit className="h-5 w-5" />
                                        </Link>
                                        <button
                                            onClick={() => handleDelete(position.id)}
                                            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>

                                    <Link
                                        to={`/employees?jobTitle=${encodeURIComponent(position.title)}`}
                                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        View Staff →
                                    </Link>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Empty States */}
            {filteredPositions.length === 0 && Array.isArray(positions) && positions.length === 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <Briefcase className="h-16 w-16 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No positions found</h3>
                    <p className="text-gray-500 mb-6">Create your first position to define job roles.</p>
                    <Link
                        to="/employees/positions/new"
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 no-underline inline-block text-white hover:text-white"
                    >
                        Add Position
                    </Link>
                </div>
            )}

            {filteredPositions.length === 0 && Array.isArray(positions) && positions.length > 0 && (
                <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                        <Filter className="h-16 w-16 mx-auto" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No matching positions</h3>
                    <p className="text-gray-500 mb-6">Try adjusting your search filters.</p>
                    <button
                        onClick={() => {
                            setSearchTerm('');
                            setSelectedDepartment('all');
                            setSelectedType('all');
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

export default Position;