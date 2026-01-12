import {
    AlertCircle,
    BarChart3,
    Building2,
    CheckCircle,
    CheckSquare,
    Clock,
    Filter,
    Plus,
    TrendingUp,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { departmentsAPI } from '../../api/departments';
import { employeesAPI } from '../../api/employees';
import { tasksAPI } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import DataTable from '../shared/DataTable';

const TaskBoard = () => {
    const { user, hasAnyRole } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [availableDepartments, setAvailableDepartments] = useState([]);
    const [filters, setFilters] = useState({
        department: 'all',
        employee: 'all',
        status: 'all',
        priority: 'all',
        search: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            // Fetch all tasks, employees, and departments
            const [tasksData, employeesData, departmentsData] = await Promise.all([
                tasksAPI.getAll(),
                employeesAPI.getAll(),
                departmentsAPI.getAll()
            ]);
            setTasks(Array.isArray(tasksData) ? tasksData : []);
            setEmployees(Array.isArray(employeesData) ? employeesData : []);
            setAvailableDepartments(Array.isArray(departmentsData) ? departmentsData : (departmentsData.content || []));
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.message || 'Failed to connect to the task service.');
        } finally {
            setLoading(false);
        }
    };

    // Apply filters
    const filteredTasks = tasks.filter(task => {
        if (filters.department !== 'all') {
            const employee = employees.find(emp => emp.employeeId === task.employeeId);
            if (!employee) return false;

            const selectedDeptObj = availableDepartments.find(d => String(d.id) === String(filters.department));
            const selectedDeptName = (selectedDeptObj ? selectedDeptObj.name : filters.department).toLowerCase().trim();
            const employeeDeptName = (employee.department || '').toLowerCase().trim();

            if (employeeDeptName !== selectedDeptName && String(employee.departmentId) !== String(filters.department)) {
                return false;
            }
        }
        if (filters.employee !== 'all' && task.employeeId !== filters.employee) return false;
        if (filters.status !== 'all' && task.status !== filters.status) return false;
        if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
        if (filters.search && !task.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
    });

    // Calculate statistics
    const stats = {
        total: filteredTasks.length,
        pending: filteredTasks.filter(t => t.status === 'PENDING').length,
        inProgress: filteredTasks.filter(t => t.status === 'IN_PROGRESS').length,
        completed: filteredTasks.filter(t => t.status === 'COMPLETED').length,
        onHold: filteredTasks.filter(t => t.status === 'ON_HOLD').length,
        cancelled: filteredTasks.filter(t => t.status === 'CANCELLED').length,
        overdue: filteredTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'COMPLETED').length,
        highPriority: filteredTasks.filter(t => t.priority === 'HIGH' || t.priority === 'CRITICAL').length,
        completionRate: filteredTasks.length > 0 ? Math.round((filteredTasks.filter(t => t.status === 'COMPLETED').length / filteredTasks.length) * 100) : 0
    };

    // Get unique departments
    const departments = [...new Set(employees.map(emp => emp.department).filter(Boolean))];

    // Calculate employee task distribution
    const employeeTaskStats = employees.map(employee => {
        const employeeTasks = filteredTasks.filter(t => t.employeeId === employee.employeeId);
        const completedTasks = employeeTasks.filter(t => t.status === 'COMPLETED').length;
        const inProgressTasks = employeeTasks.filter(t => t.status === 'IN_PROGRESS').length;
        const overdueTasks = employeeTasks.filter(t =>
            t.dueDate &&
            new Date(t.dueDate) < new Date() &&
            t.status !== 'COMPLETED'
        ).length;

        return {
            employeeId: employee.employeeId,
            name: `${employee.firstName} ${employee.lastName}`,
            department: employee.department,
            totalTasks: employeeTasks.length,
            completed: completedTasks,
            inProgress: inProgressTasks,
            overdue: overdueTasks,
            completionRate: employeeTasks.length > 0 ? Math.round((completedTasks / employeeTasks.length) * 100) : 0
        };
    }).filter(emp => emp.totalTasks > 0); // Only show employees with tasks

    // Calculate department breakdown
    const departmentStats = (availableDepartments.length > 0 ? availableDepartments.map(d => d.name) : departments).map(dept => {
        const deptEmployees = employees.filter(emp => (emp.department || '').toLowerCase() === dept.toLowerCase());
        const deptTasks = filteredTasks.filter(t => {
            const employee = employees.find(emp => emp.employeeId === t.employeeId);
            return employee && (employee.department || '').toLowerCase() === dept.toLowerCase();
        });
        const completedTasks = deptTasks.filter(t => t.status === 'COMPLETED').length;

        return {
            department: dept,
            employees: deptEmployees.length,
            totalTasks: deptTasks.length,
            completed: completedTasks,
            inProgress: deptTasks.filter(t => t.status === 'IN_PROGRESS').length,
            completionRate: deptTasks.length > 0 ? Math.round((completedTasks / deptTasks.length) * 100) : 0
        };
    });

    // Get recent tasks
    const recentTasks = [...filteredTasks]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    const recentCompletedTasks = [...filteredTasks]
        .filter(t => t.status === 'COMPLETED')
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
        .slice(0, 5);

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        return employee ? `${employee.firstName} ${employee.lastName}` : employeeId;
    };

    const getPriorityColor = (priority) => {
        const colors = {
            'LOW': 'bg-gray-100 text-gray-800',
            'MEDIUM': 'bg-blue-100 text-blue-800',
            'HIGH': 'bg-orange-100 text-orange-800',
            'CRITICAL': 'bg-red-100 text-red-800'
        };
        return colors[priority] || colors.MEDIUM;
    };

    const getStatusColor = (status) => {
        const colors = {
            'PENDING': 'bg-yellow-100 text-yellow-800',
            'IN_PROGRESS': 'bg-blue-100 text-blue-800',
            'COMPLETED': 'bg-green-100 text-green-800',
            'ON_HOLD': 'bg-gray-100 text-gray-800',
            'CANCELLED': 'bg-red-100 text-red-800'
        };
        return colors[status] || colors.PENDING;
    };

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
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Tasks</h3>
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
                    <h1 className="text-2xl font-bold text-gray-800">Task Board</h1>
                    <p className="text-gray-600">Company-wide task overview and analytics</p>
                </div>
                <div className="flex space-x-3 mt-4 md:mt-0">
                    {hasAnyRole(['ADMIN', 'HR']) && (
                        <>
                            {user?.role !== 'ADMIN' && (
                                <Link
                                    to="/tasks/my-tasks"
                                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center"
                                >
                                    <Users className="h-5 w-5 mr-2" />
                                    My Tasks
                                </Link>
                            )}
                            <Link
                                to="/tasks/new"
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                            >
                                <Plus className="h-5 w-5 mr-2" />
                                New Task
                            </Link>
                        </>
                    )}
                </div>
            </div>

            {/* Statistics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Tasks</p>
                            <p className="text-3xl font-bold mt-2">{stats.total}</p>
                        </div>
                        <CheckSquare className="h-8 w-8 text-blue-600" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">In Progress</p>
                            <p className="text-3xl font-bold mt-2">{stats.inProgress}</p>
                        </div>
                        <Clock className="h-8 w-8 text-blue-500" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Completed</p>
                            <p className="text-3xl font-bold mt-2">{stats.completed}</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Overdue</p>
                            <p className="text-3xl font-bold mt-2 text-red-600">{stats.overdue}</p>
                        </div>
                        <AlertCircle className="h-8 w-8 text-red-600" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Completion Rate</p>
                            <p className="text-3xl font-bold mt-2 text-green-600">{stats.completionRate}%</p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-green-600" />
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                        <select
                            value={filters.department}
                            onChange={(e) => setFilters({ ...filters, department: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Departments</option>
                            {availableDepartments.map(dept => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
                        <select
                            value={filters.employee}
                            onChange={(e) => setFilters({ ...filters, employee: e.target.value })}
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
                        <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="ON_HOLD">On Hold</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                        <select
                            value={filters.priority}
                            onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Priorities</option>
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                            <option value="CRITICAL">Critical</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ department: 'all', employee: 'all', status: 'all', priority: 'all', search: '' })}
                            className="w-full px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Clear
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column - Employee Task Distribution */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Users className="h-5 w-5 mr-2 text-blue-600" />
                            Employee Task Distribution
                        </h2>
                        <div className="overflow-x-auto">

                            <DataTable
                                columns={[
                                    {
                                        field: 'name',
                                        header: 'Employee',
                                        sortable: true,
                                        render: (value) => <div className="text-sm font-medium text-gray-900">{value}</div>
                                    },
                                    {
                                        field: 'department',
                                        header: 'Department',
                                        sortable: true,
                                        render: (value) => <div className="text-sm text-gray-600">{value}</div>
                                    },
                                    {
                                        field: 'totalTasks',
                                        header: 'Total',
                                        sortable: true,
                                        render: (value) => <div className="text-sm font-medium text-center">{value}</div>
                                    },
                                    {
                                        field: 'inProgress',
                                        header: 'In Progress',
                                        sortable: true,
                                        render: (value) => (
                                            <div className="text-center">
                                                <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                                    {value}
                                                </span>
                                            </div>
                                        )
                                    },
                                    {
                                        field: 'completed',
                                        header: 'Completed',
                                        sortable: true,
                                        render: (value) => (
                                            <div className="text-center">
                                                <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                                                    {value}
                                                </span>
                                            </div>
                                        )
                                    },
                                    {
                                        field: 'overdue',
                                        header: 'Overdue',
                                        sortable: true,
                                        render: (value) => (
                                            <div className="text-center">
                                                {value > 0 ? (
                                                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800">
                                                        {value}
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-400">-</span>
                                                )}
                                            </div>
                                        )
                                    },
                                    {
                                        field: 'completionRate',
                                        header: 'Rate',
                                        sortable: true,
                                        render: (value) => (
                                            <div className="flex items-center justify-center">
                                                <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                                    <div
                                                        className="bg-green-600 h-2 rounded-full"
                                                        style={{ width: `${value}%` }}
                                                    ></div>
                                                </div>
                                                <span className="text-xs font-medium">{value}%</span>
                                            </div>
                                        )
                                    }
                                ]}
                                data={employeeTaskStats}
                                loading={false}
                                itemsPerPage={10}
                                totalPages={Math.ceil(employeeTaskStats.length / 10)}
                                emptyMessage="No employees with assigned tasks"
                            />
                        </div>
                    </div>

                    {/* Department Breakdown */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Building2 className="h-5 w-5 mr-2 text-blue-600" />
                            Department Breakdown
                        </h2>
                        <div className="space-y-4">
                            {departmentStats.map(dept => (
                                <div key={dept.department} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-2">
                                        <h3 className="font-semibold text-gray-900">{dept.department}</h3>
                                        <span className="text-sm text-gray-500">{dept.employees} employees</span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 mb-3">
                                        <div>
                                            <p className="text-xs text-gray-500">Total Tasks</p>
                                            <p className="text-lg font-bold">{dept.totalTasks}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">In Progress</p>
                                            <p className="text-lg font-bold text-blue-600">{dept.inProgress}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Completed</p>
                                            <p className="text-lg font-bold text-green-600">{dept.completed}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-gray-600">Completion Rate</span>
                                            <span className="font-medium">{dept.completionRate}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-green-600 h-2 rounded-full"
                                                style={{ width: `${dept.completionRate}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {departmentStats.length === 0 && (
                                <p className="text-center py-8 text-gray-500">No department data available</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column - Recent Activity */}
                <div className="space-y-6">
                    {/* Recent Tasks */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
                            Recent Tasks
                        </h2>
                        <div className="space-y-3">
                            {recentTasks.map(task => (
                                <Link
                                    key={task.id}
                                    to={`/tasks/${task.id}`}
                                    className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="font-medium text-sm text-gray-900 line-clamp-1">{task.title}</p>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
                                            {task.priority}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs text-gray-600">{getEmployeeName(task.employeeId)}</p>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(task.status)}`}>
                                            {task.status}
                                        </span>
                                    </div>
                                </Link>
                            ))}
                            {recentTasks.length === 0 && (
                                <p className="text-center py-4 text-gray-500 text-sm">No recent tasks</p>
                            )}
                        </div>
                    </div>

                    {/* Recently Completed */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                            Recently Completed
                        </h2>
                        <div className="space-y-3">
                            {recentCompletedTasks.map(task => (
                                <Link
                                    key={task.id}
                                    to={`/tasks/${task.id}`}
                                    className="block p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    <p className="font-medium text-sm text-gray-900 mb-2 line-clamp-1">{task.title}</p>
                                    <div className="flex items-center justify-between">
                                        <p className="text-xs text-gray-600">{getEmployeeName(task.employeeId)}</p>
                                        <span className="text-xs text-green-600">✓ Done</span>
                                    </div>
                                </Link>
                            ))}
                            {recentCompletedTasks.length === 0 && (
                                <p className="text-center py-4 text-gray-500 text-sm">No completed tasks yet</p>
                            )}
                        </div>
                    </div>

                    {/* Task Status Summary */}
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Status Summary</h2>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Pending</span>
                                <span className="font-bold text-yellow-600">{stats.pending}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">In Progress</span>
                                <span className="font-bold text-blue-600">{stats.inProgress}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">On Hold</span>
                                <span className="font-bold text-gray-600">{stats.onHold}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-gray-600">Cancelled</span>
                                <span className="font-bold text-red-600">{stats.cancelled}</span>
                            </div>
                            <div className="flex justify-between items-center pt-3 border-t">
                                <span className="text-sm text-gray-600">High Priority</span>
                                <span className="font-bold text-orange-600">{stats.highPriority}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskBoard;