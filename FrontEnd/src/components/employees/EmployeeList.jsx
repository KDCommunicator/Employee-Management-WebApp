import { Grid, List, Search, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { departmentsAPI } from '../../api/departments';
import { employeesAPI } from '../../api/employees';
import { useAuth } from '../../hooks/useAuth';
import EmployeeCard from './EmployeeCard';

const EmployeeList = () => {
    const { hasAnyRole } = useAuth();
    const [searchParams] = useSearchParams();
    const [employees, setEmployees] = useState([]);
    const [availableDepartments, setAvailableDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('all');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [selectedJobTitle, setSelectedJobTitle] = useState('all');
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

    // Check if user can add employees
    const canAddEmployee = hasAnyRole(['ADMIN', 'HR']);

    useEffect(() => {
        fetchInitialData();
    }, []);

    useEffect(() => {
        // Handle URL parameters for filtering
        const deptParam = searchParams.get('department');
        const jobParam = searchParams.get('jobTitle');
        const searchParam = searchParams.get('search');

        if (deptParam) setSelectedDepartment(deptParam);
        if (jobParam) setSelectedJobTitle(jobParam);
        if (searchParam) setSearchTerm(searchParam);
    }, [searchParams]);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [empData, deptData] = await Promise.all([
                employeesAPI.getAll(),
                departmentsAPI.getAll()
            ]);

            // Normalize employees data
            let employeesArray = [];
            if (Array.isArray(empData)) {
                employeesArray = empData;
            } else if (empData && Array.isArray(empData.content)) {
                employeesArray = empData.content;
            }
            setEmployees(employeesArray);

            // Normalize departments
            setAvailableDepartments(Array.isArray(deptData) ? deptData : (deptData.content || []));

        } catch (error) {
            console.error('Error fetching initial data:', error);
            setError(error.message || 'Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = () => {
        // Redundant with fetchInitialData in this setup, but kept for refresh button
        fetchInitialData();
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this employee?')) {
            try {
                await employeesAPI.deleteByEmployeeId(id);
                setEmployees(employees.filter(emp => emp.employeeId !== id));
            } catch (error) {
                console.error('Error deleting employee:', error);
                alert('Failed to delete employee: ' + error.message);
            }
        }
    };

    // Safe filtering - ensure employees is always treated as array
    const filteredEmployees = employees.filter(employee => {
        if (!employee) return false;

        const firstName = employee.firstName || '';
        const lastName = employee.lastName || '';
        const email = employee.email || '';
        const employeeId = employee.employeeId || '';
        const departmentId = String(employee.departmentId || '').trim();
        const jobTitle = employee.jobTitle || '';

        // Determine if we need to match by ID or Name
        const selectedDeptObj = availableDepartments.find(d => String(d.id) === String(selectedDepartment));
        const selectedDeptName = (selectedDeptObj ? selectedDeptObj.name : selectedDepartment).toLowerCase().trim();
        const employeeDeptName = (employee.department || '').toLowerCase().trim();

        const matchesSearch =
            firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employeeId.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesDepartment =
            selectedDepartment === 'all' ||
            departmentId === String(selectedDepartment).trim() ||
            employeeDeptName === String(selectedDepartment).toLowerCase().trim() ||
            employeeDeptName === selectedDeptName;

        const matchesStatus =
            selectedStatus === 'all' ||
            (employee.status || '').toUpperCase() === selectedStatus.toUpperCase();

        const matchesJobTitle = selectedJobTitle === 'all' || jobTitle.toLowerCase() === selectedJobTitle.toLowerCase();

        return matchesSearch && matchesDepartment && matchesStatus && matchesJobTitle;
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12">
                <div className="text-red-500 mb-4">
                    <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Employees</h3>
                <p className="text-gray-500 mb-4">{error}</p>
                <button
                    onClick={fetchEmployees}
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
                    <h1 className="text-2xl font-bold text-gray-800">Employees</h1>
                    <p className="text-gray-600">Manage your organization's employees</p>
                </div>
                {/* Only show Add Employee button for ADMIN/HR */}
                {canAddEmployee && (
                    <Link
                        to="/employees/new"
                        className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                        <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        Add Employee
                    </Link>
                )}
            </div>

            {/* Filters & Controls */}
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Search & Filters */}
                    <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Search Employees
                            </label>
                            <input
                                type="text"
                                placeholder="Search by name, email, or ID..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        {/* Department Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Department
                            </label>
                            <select
                                value={selectedDepartment}
                                onChange={(e) => setSelectedDepartment(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Departments</option>
                                {availableDepartments.map(dept => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Status</option>
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="ON_LEAVE">On Leave</option>
                                <option value="TERMINATED">Terminated</option>
                            </select>
                        </div>
                    </div>

                    {/* View Controls */}
                    <div className="flex items-center space-x-3">
                        {/* View Toggle */}
                        <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p - 2 ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'} `}
                            >
                                <Grid className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p - 2 ${viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'} `}
                            >
                                <List className="h-5 w-5" />
                            </button>
                        </div>



                        {/* Action Buttons */}
                        <div className="flex space-x-2">
                            <button
                                onClick={fetchEmployees}
                                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                            >
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="mb-6 flex items-center justify-between">
                <p className="text-gray-600">
                    Showing <span className="font-semibold">{filteredEmployees.length}</span> of{' '}
                    <span className="font-semibold">{employees.length}</span> employees
                </p>
                <div className="text-sm text-gray-500">
                    {[
                        selectedDepartment !== 'all' && `Department: ${availableDepartments.find(d => d.id === selectedDepartment)?.name || selectedDepartment}`,
                        selectedJobTitle !== 'all' && `Job Title: ${selectedJobTitle}`
                    ].filter(Boolean).join(' • ')}
                </div>
            </div>

            {/* Employees Display */}
            {
                viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredEmployees.map((employee) => (
                            <EmployeeCard
                                key={employee.id || employee.employeeId}
                                employee={employee}
                                showActions={true}
                                variant="grid"
                                onDelete={() => handleDelete(employee.employeeId)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredEmployees.map((employee) => (
                            <EmployeeCard
                                key={employee.id || employee.employeeId}
                                employee={employee}
                                showActions={true}
                                variant="list"
                                onDelete={() => handleDelete(employee.employeeId)}
                            />
                        ))}
                    </div>
                )
            }

            {/* Empty State */}
            {
                filteredEmployees.length === 0 && employees.length === 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-4">
                            <Users className="h-16 w-16 mx-auto" strokeWidth={1.5} />
                        </div>
                        <h3 className="text-lg font-medium text-gray-700 mb-2">No employees found</h3>
                        {canAddEmployee ? (
                            <>
                                <p className="text-gray-500 mb-6">Your employee list is empty. Add your first employee to get started.</p>
                                <Link
                                    to="/employees/new"
                                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                                >
                                    Add New Employee
                                </Link>
                            </>
                        ) : (
                            <p className="text-gray-500 mb-6">No employees have been added to the system yet.</p>
                        )}
                    </div>
                )
            }

            {
                filteredEmployees.length === 0 && employees.length > 0 && (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-4">
                            <Search className="h-16 w-16 mx-auto" strokeWidth={1.5} />
                        </div>
                        <h3 className="text-lg font-medium text-gray-700 mb-2">No matching employees</h3>
                        <p className="text-gray-500 mb-6">Try adjusting your search filters.</p>
                        <button
                            onClick={() => {
                                setSearchTerm('');
                                setSelectedDepartment('all');
                                setSelectedStatus('all');
                                setSelectedJobTitle('all');
                            }}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                            Clear Filters
                        </button>
                    </div>
                )
            }
        </div >
    );
};

export default EmployeeList;