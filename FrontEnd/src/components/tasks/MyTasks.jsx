import { AlertCircle, Calendar, CheckSquare, Clock, Filter, Tag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { tasksAPI } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';

const MyTasks = () => {
    const { user, hasAnyRole } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        status: 'all',
        priority: 'all',
        search: ''
    });

    const statusColumns = [
        { id: 'PENDING', title: 'To Do', color: 'bg-yellow-50', textColor: 'text-yellow-800', icon: <Clock className="h-4 w-4" /> },
        { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-blue-50', textColor: 'text-blue-800', icon: <AlertCircle className="h-4 w-4" /> },
        { id: 'COMPLETED', title: 'Completed', color: 'bg-green-50', textColor: 'text-green-800', icon: <CheckSquare className="h-4 w-4" /> },
        { id: 'ON_HOLD', title: 'On Hold', color: 'bg-gray-50', textColor: 'text-gray-800', icon: <Clock className="h-4 w-4" /> },
    ];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [tasksData, employeesData] = await Promise.all([
                tasksAPI.getAll(user?.employeeId), // Always filter by current user
                employeesAPI.getAll()
            ]);
            setTasks(Array.isArray(tasksData) ? tasksData : []);
            setEmployees(Array.isArray(employeesData) ? employeesData : []);
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.message || 'Failed to connect to the task service.');
        } finally {
            setLoading(false);
        }
    };

    const getPriorityBadge = (priority) => {
        const config = {
            'LOW': { color: 'bg-gray-100 text-gray-800', label: 'Low' },
            'MEDIUM': { color: 'bg-blue-100 text-blue-800', label: 'Medium' },
            'HIGH': { color: 'bg-orange-100 text-orange-800', label: 'High' },
            'CRITICAL': { color: 'bg-red-100 text-red-800', label: 'Critical' },
        };

        const { color, label } = config[priority] || config.MEDIUM;
        return <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${color}`}>{label}</span>;
    };

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        return employee ? `${employee.firstName} ${employee.lastName}` : employeeId;
    };

    const getEmployeeAvatar = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        if (!employee) return 'E';
        return `${employee.firstName.charAt(0)}${employee.lastName.charAt(0)}`;
    };

    const formatDate = (dateString) => {
        if (!dateString) return null;
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const isOverdue = (dueDate) => {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    };

    const filteredTasks = tasks.filter(task => {
        if (filters.status !== 'all' && task.status !== filters.status) return false;
        if (filters.priority !== 'all' && task.priority !== filters.priority) return false;
        if (filters.search && !task.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
    });

    const getTasksByStatus = (status) => {
        return filteredTasks.filter(task => task.status === status);
    };

    const getVisibleColumns = () => {
        if (filters.status === 'all') return statusColumns;
        return statusColumns.filter(col => col.id === filters.status);
    };

    const handleStatusChange = async (taskId, newStatus) => {
        try {
            await tasksAPI.updateStatus(taskId, newStatus);
            setTasks(tasks.map(task =>
                task.id === taskId ? { ...task, status: newStatus } : task
            ));
        } catch (error) {
            console.error('Error updating task status:', error);
        }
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
                    <h1 className="text-2xl font-bold text-gray-800">My Tasks</h1>
                    <p className="text-gray-600">Manage and track your assigned tasks</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                            {statusColumns.map(col => (
                                <option key={col.id} value={col.id}>{col.title}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Priority
                        </label>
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
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search
                        </label>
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
                            onClick={() => setFilters({ status: 'all', priority: 'all', search: '' })}
                            className="w-full px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <CheckSquare className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Total Tasks</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">{filteredTasks.length}</p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Clock className="h-5 w-5 text-yellow-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Pending</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {filteredTasks.filter(t => t.status === 'PENDING').length}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <AlertCircle className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">In Progress</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {filteredTasks.filter(t => t.status === 'IN_PROGRESS').length}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <CheckSquare className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Completed</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {filteredTasks.filter(t => t.status === 'COMPLETED').length}
                    </p>
                </div>
            </div>

            {/* Kanban Board */}
            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-${getVisibleColumns().length} gap-6`}>
                {getVisibleColumns().map(column => {
                    const columnTasks = getTasksByStatus(column.id);

                    return (
                        <div key={column.id} className="flex flex-col">
                            {/* Column Header */}
                            <div className={`${column.color} rounded-t-xl p-4`}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <span className={`${column.textColor} mr-2`}>{column.icon}</span>
                                        <h3 className="font-semibold text-gray-800">{column.title}</h3>
                                    </div>
                                    <span className={`${column.textColor} bg-white bg-opacity-50 px-2 py-1 rounded-full text-sm font-medium`}>
                                        {columnTasks.length}
                                    </span>
                                </div>
                            </div>

                            {/* Tasks List */}
                            <div className={`${column.color.replace('50', '100')} rounded-b-xl p-4 flex-1 min-h-[500px]`}>
                                <div className="space-y-4">
                                    {columnTasks.map(task => (
                                        <div
                                            key={task.id}
                                            className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4 border border-gray-200"
                                        >
                                            {/* Task Header */}
                                            <div className="flex justify-between items-start mb-3">
                                                <Link
                                                    to={`/tasks/${task.id}`}
                                                    className="font-medium text-gray-900 hover:text-blue-600 line-clamp-2"
                                                >
                                                    {task.title}
                                                </Link>
                                                {getPriorityBadge(task.priority)}
                                            </div>

                                            {/* Task Description */}
                                            {task.description && (
                                                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                                                    {task.description}
                                                </p>
                                            )}

                                            {/* Task Meta */}
                                            <div className="space-y-2">
                                                {/* Due Date */}
                                                {task.dueDate && (
                                                    <div className="flex items-center">
                                                        <Calendar className={`h-3 w-3 mr-2 ${isOverdue(task.dueDate) ? 'text-red-400' : 'text-gray-400'
                                                            }`} />
                                                        <span className={`text-xs ${isOverdue(task.dueDate) ? 'text-red-600 font-medium' : 'text-gray-600'
                                                            }`}>
                                                            {formatDate(task.dueDate)}
                                                            {isOverdue(task.dueDate) && ' (Overdue)'}
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Tags */}
                                                {task.tags && (
                                                    <div className="flex items-center flex-wrap gap-1">
                                                        <Tag className="h-3 w-3 text-gray-400 mr-1" />
                                                        {task.tags.split(',').slice(0, 2).map((tag, idx) => (
                                                            <span key={idx} className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                                                                {tag.trim()}
                                                            </span>
                                                        ))}
                                                        {task.tags.split(',').length > 2 && (
                                                            <span className="text-xs text-gray-500">
                                                                +{task.tags.split(',').length - 2} more
                                                            </span>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Progress */}
                                                {task.progressPercentage > 0 && (
                                                    <div>
                                                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                                                            <span>Progress</span>
                                                            <span>{task.progressPercentage}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                                            <div
                                                                className="bg-blue-600 h-2 rounded-full"
                                                                style={{ width: `${task.progressPercentage}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Task Actions */}
                                            <div className="flex justify-between items-center mt-4 pt-3 border-t">
                                                <div className="flex items-center">
                                                    <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center text-xs font-medium text-blue-600">
                                                        {getEmployeeAvatar(task.employeeId)}
                                                    </div>
                                                    {task.projectName && (
                                                        <span className="ml-2 text-xs text-gray-500 truncate max-w-[80px]">
                                                            {task.projectName}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => handleStatusChange(task.id, 'COMPLETED')}
                                                        className="text-xs text-green-600 hover:text-green-800"
                                                        title="Mark Complete"
                                                    >
                                                        <CheckSquare className="h-4 w-4" />
                                                    </button>
                                                    <select
                                                        value={task.status}
                                                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                                        className="text-xs border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                    >
                                                        {statusColumns.map(col => (
                                                            <option key={col.id} value={col.id}>{col.title}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {columnTasks.length === 0 && (
                                        <div className="text-center py-8">
                                            <div className="text-gray-400 mb-2">
                                                {column.id === 'PENDING' && <Clock className="h-8 w-8 mx-auto" />}
                                                {column.id === 'IN_PROGRESS' && <AlertCircle className="h-8 w-8 mx-auto" />}
                                                {column.id === 'COMPLETED' && <CheckSquare className="h-8 w-8 mx-auto" />}
                                                {column.id === 'ON_HOLD' && <Clock className="h-8 w-8 mx-auto" />}
                                            </div>
                                            <p className="text-sm text-gray-500">No tasks in this column</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default MyTasks;
