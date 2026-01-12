import { AlertCircle, BarChart3, CheckCircle2, Clock, FolderKanban, Plus, Search, TrendingUp, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { projectAPI } from '../../api/projects';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../common/LoadingSpinner';

const ProjectManagement = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [projects, setProjects] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProjects = useCallback(async () => {
        try {
            setLoading(true);
            const [projectsData, employeesData] = await Promise.all([
                isAdmin ? projectAPI.getAll() : projectAPI.getByEmployee(user?.employeeId),
                employeesAPI.getAll()
            ]);
            setProjects(Array.isArray(projectsData) ? projectsData : []);
            setEmployees(Array.isArray(employeesData) ? employeesData : []);
            setError(null);
        } catch (err) {
            console.error('Error fetching projects:', err);
            const errorMessage = err.response?.data?.message || err.message || 'Failed to load project data.';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    }, [isAdmin, user?.employeeId]);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const getStatusBadge = (status) => {
        const styles = {
            'ACTIVE': 'bg-green-100 text-green-800 border-green-200',
            'PLANNED': 'bg-blue-100 text-blue-800 border-blue-200',
            'ON_HOLD': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'COMPLETED': 'bg-gray-100 text-gray-800 border-gray-200',
            'CANCELLED': 'bg-red-100 text-red-800 border-red-200'
        };
        const style = styles[status] || 'bg-gray-100 text-gray-800 border-gray-200';
        return (
            <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${style}`}>
                {status}
            </span>
        );
    };

    const getPriorityBadge = (priority) => {
        const styles = {
            'HIGH': 'bg-red-100 text-red-600 border-red-200',
            'MEDIUM': 'bg-yellow-100 text-yellow-600 border-yellow-200',
            'LOW': 'bg-green-100 text-green-600 border-green-200'
        };
        const style = styles[priority] || 'bg-gray-100 text-gray-600 border-gray-200';
        return (
            <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${style}`}>
                {priority}
            </span>
        );
    };

    const getManagerName = (managerId) => {
        if (!managerId) return 'Unassigned';
        const emp = employees.find(e => e.employeeId === managerId);
        return emp ? `${emp.firstName} ${emp.lastName}` : managerId;
    };

    const filteredProjects = projects.filter(project => {
        const matchesSearch = project.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const stats = [
        { label: 'Active Projects', value: projects.filter(p => p.status === 'ACTIVE').length, icon: Clock, color: 'blue' },
        { label: 'Completed', value: projects.filter(p => p.status === 'COMPLETED').length, icon: CheckCircle2, color: 'green' },
        { label: 'On Hold', value: projects.filter(p => p.status === 'ON_HOLD').length, icon: AlertCircle, color: 'yellow' },
        { label: 'Total Tasks', value: projects.reduce((sum, p) => sum + (p.totalTasks || 0), 0), icon: BarChart3, color: 'purple' },
    ];

    if (loading) return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
    if (error) return (
        <div className="max-w-7xl mx-auto p-6">
            <div className="p-4 bg-red-50 text-red-600 rounded-lg flex items-center justify-between">
                <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    {error}
                </div>
                <button
                    onClick={fetchProjects}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                >
                    Retry
                </button>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8 font-jakarta">
                <h1 className="text-2xl font-bold text-gray-800">
                    {isAdmin ? 'Project Management' : 'My Projects'}
                </h1>
                <p className="text-gray-600">
                    {isAdmin ? 'Track and manage all company projects' : 'View and manage projects you are assigned to'}
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-lg bg-${stat.color}-50`}>
                                    <Icon className={`h-6 w-6 text-${stat.color}-600`} />
                                </div>
                                <TrendingUp className="h-5 w-5 text-green-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                                <p className="text-sm text-gray-600">{stat.label}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6 border border-gray-100">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Search className="h-4 w-4 inline mr-1" />
                            Search Projects
                        </label>
                        <input
                            type="text"
                            placeholder="Search by project name or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="PLANNED">Planning</option>
                            <option value="ACTIVE">Active</option>
                            <option value="ON_HOLD">On Hold</option>
                            <option value="COMPLETED">Completed</option>
                        </select>
                    </div>

                    {isAdmin && (
                        <div className="flex items-end">
                            <button
                                onClick={() => navigate('new')}
                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center shadow-lg shadow-blue-200 transition-all font-medium"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                New Project
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Results Count */}
            <div className="mb-4">
                <p className="text-gray-600">
                    Showing <span className="font-semibold text-blue-600">{filteredProjects.length}</span> of{' '}
                    <span className="font-semibold">{projects.length}</span> projects
                </p>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                    <div key={project.id} className="bg-white rounded-2xl shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden border border-gray-100 group">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">{project.name}</h3>
                                    <p className="text-sm text-gray-500 line-clamp-2 mt-1">{project.description}</p>
                                </div>
                                <div className="flex flex-col items-end space-y-2">
                                    {getStatusBadge(project.status)}
                                    {getPriorityBadge(project.priority)}
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="mb-6">
                                <div className="flex justify-between text-sm text-gray-600 mb-2">
                                    <span>Progress</span>
                                    <span className="font-medium">{project.progress || 0}%</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2">
                                    <div
                                        className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                                        style={{ width: `${project.progress || 0}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Project Details */}
                            <div className="space-y-3 mb-6">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-500">Timeline</span>
                                    <span className="text-sm font-medium text-gray-700">
                                        {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'N/A'} - {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'N/A'}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-500">Team</span>
                                    <div className="flex items-center">
                                        <Users className="h-4 w-4 text-gray-400 mr-1" />
                                        <span className="text-sm font-medium text-gray-700">{project.teamSize || 0} members</span>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-500">Tasks</span>
                                    <span className="text-sm font-medium text-gray-700">
                                        {project.tasksCompleted || 0}/{project.totalTasks || 0}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-500">Budget</span>
                                    <span className="text-sm font-medium text-gray-700">
                                        ${(project.spent || 0).toLocaleString()}/${(project.budget || 0).toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* Manager & Actions */}
                            <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                                <div>
                                    <p className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">Manager</p>
                                    <p className="text-sm font-medium text-gray-700">{getManagerName(project.manager)}</p>
                                </div>

                                <Link
                                    to={`/tasks/projects/${project.id}`}
                                    className="text-sm text-blue-600 hover:text-blue-800 font-bold flex items-center transition-colors"
                                >
                                    View Project
                                    <TrendingUp className="h-4 w-4 ml-1" />
                                </Link>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredProjects.length === 0 && (
                <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 mt-10">
                    <FolderKanban className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No projects found</h3>
                    <p className="text-gray-500 max-w-xs mx-auto">Try adjusting your search filters or create a new project to get started.</p>
                </div>
            )}
        </div>
    );
};

export default ProjectManagement;
