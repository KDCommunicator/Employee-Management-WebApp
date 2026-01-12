import {
    Briefcase,
    ChevronRight,
    DollarSign,
    Edit,
    Home,
    Plus,
    Search,
    Settings,
    Shield,
    Trash2,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { payrollAPI } from '../../api/payroll';
import LoadingSpinner from '../common/LoadingSpinner';

import DataTable from '../shared/DataTable';

const SalaryStructure = () => {
    const [structures, setStructures] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [employees, setEmployees] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [salaryData, empData] = await Promise.all([
                payrollAPI.getSalaryStructures(),
                employeesAPI.getAll()
            ]);

            setStructures(Array.isArray(salaryData) ? salaryData : []);
            setEmployees(Array.isArray(empData) ? empData : []);
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.message || 'Failed to load salary structures. Please ensure the backend server is running.');
            setStructures([]);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this salary grade? This action cannot be undone.')) {
            try {
                await payrollAPI.deleteSalaryStructure(id);
                setStructures(structures.filter(s => s.id !== id));
            } catch (error) {
                console.error('Error deleting salary structure:', error);
                alert('Failed to delete salary structure');
            }
        }
    };

    const filteredStructures = structures.filter(structure =>
        (structure.grade || structure.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (structure.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        {
            field: 'grade',
            header: 'Grade',
            sortable: true,
            render: (_, structure) => (
                <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                        <Shield className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                        <div className="text-sm font-medium text-gray-900">{structure.grade || structure.name || 'Grade'}</div>
                        <div className="text-sm text-gray-500">{structure.description || 'No description'}</div>
                    </div>
                </div>
            )
        },
        {
            field: 'salaryRange',
            header: 'Salary Range',
            sortable: true,
            render: (_, structure) => (
                <>
                    <div className="text-sm text-gray-900">
                        {formatCurrency(structure.minSalary || 0)} - {formatCurrency(structure.maxSalary || 0)}
                    </div>
                    <div className="text-sm text-gray-500">
                        Mid: {formatCurrency((structure.minSalary + structure.maxSalary) / 2 || 0)}
                    </div>
                </>
            )
        },
        {
            field: 'employeeCount',
            header: 'Employees',
            sortable: true,
            render: (value) => (
                <div className="flex items-center">
                    <Users className="h-4 w-4 text-gray-400 mr-2" />
                    <span className="text-sm text-gray-900">{value || 0}</span>
                </div>
            )
        }
    ];

    if (loading) return <LoadingSpinner />;

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="text-red-500 mb-4">
                    <Settings className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Error Loading Salary Structures</h3>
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
            <div className="mb-6">
                <nav className="flex mb-4" aria-label="Breadcrumb">
                    <ol className="inline-flex items-center space-x-1 md:space-x-3">
                        <li className="inline-flex items-center">
                            <Link to="/payroll" className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-blue-600">
                                <Home className="h-4 w-4 mr-2" />
                                <DollarSign className="h-4 w-4 mr-2" />
                                Payroll
                            </Link>
                        </li>
                        <li>
                            <div className="flex items-center">
                                <ChevronRight className="h-4 w-4 text-gray-400" />
                                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">Salary Structure</span>
                            </div>
                        </li>
                    </ol>
                </nav>

                <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Salary Structure</h1>
                        <p className="text-gray-600">Define and manage salary grades and pay components</p>
                    </div>
                    <Link
                        to="/payroll/salary-structure/new"
                        className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center shadow-md"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Create New Grade
                    </Link>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Total Grades</p>
                            <p className="text-3xl font-bold text-gray-800 mt-1">{structures.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Briefcase className="h-6 w-6 text-blue-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Employees Assigned</p>
                            <p className="text-3xl font-bold text-gray-800 mt-1">{employees.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                            <Users className="h-6 w-6 text-green-600" />
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600">Avg Salary Range</p>
                            <p className="text-3xl font-bold text-gray-800 mt-1">
                                {structures.length > 0 ? formatCurrency((structures.reduce((acc, s) => acc + ((s.minSalary + s.maxSalary) / 2), 0) / structures.length)) : '$0'}
                            </p>
                        </div>
                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                            <DollarSign className="h-6 w-6 text-purple-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                        type="text"
                        placeholder="Search salary grades..."
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Salary Structures */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <DataTable
                    columns={columns}
                    data={filteredStructures}
                    loading={loading}
                    itemsPerPage={10}
                    totalPages={Math.ceil(filteredStructures.length / 10)}
                    rowActions={(structure) => (
                        <div className="flex justify-center items-center space-x-3">
                            <Link
                                to={`/payroll/salary-structure/edit/${structure.id}`}
                                className="text-blue-600 hover:text-blue-800 transition-colors p-1"
                                title="Edit"
                            >
                                <Edit className="h-4 w-4" />
                            </Link>
                            <button
                                onClick={() => handleDelete(structure.id)}
                                className="text-red-600 hover:text-red-800 transition-colors p-1"
                                title="Delete"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                    emptyMessage="No Salary Structures Found. Create your first salary grade structure to get started."
                />
            </div>
        </div>
    );
};

export default SalaryStructure;
