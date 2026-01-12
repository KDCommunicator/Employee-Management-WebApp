import {
    AlertCircle,
    BarChart3,
    Briefcase,
    CheckCircle2,
    ChevronLeft,
    Clock,
    Edit,
    FileText,
    ListTodo,
    MoreHorizontal,
    Plus,
    Trash2,
    User,
    UserPlus,
    X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { projectAPI } from '../../api/projects';
import { tasksAPI } from '../../api/tasks';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../common/LoadingSpinner';

const ProjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [project, setProject] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [allEmployees, setAllEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [showAddMember, setShowAddMember] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [memberRole, setMemberRole] = useState('DEVELOPER');
    const [addingMember, setAddingMember] = useState(false);

    useEffect(() => {
        fetchProjectData();
    }, [id]);

    const fetchProjectData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [projectData, tasksData, membersData, employeesData] = await Promise.all([
                projectAPI.getById(id),
                tasksAPI.getByProject(id),
                projectAPI.getMembers(id),
                employeesAPI.getAll()
            ]);
            setProject(projectData);
            setTasks(tasksData || []);
            setMembers(membersData || []);
            setAllEmployees(employeesData || []);
        } catch (err) {
            console.error('Error fetching project details:', err);
            setError('Failed to load project details. It might have been deleted or moved.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
            return;
        }

        try {
            setDeleting(true);
            await projectAPI.delete(id);
            navigate('/tasks/projects');
        } catch (err) {
            console.error('Error deleting project:', err);
            alert('Failed to delete project: ' + (err.response?.data?.message || err.message));
        } finally {
            setDeleting(false);
        }
    };

    const handleAddMember = async (e) => {
        e.preventDefault();
        if (!selectedEmployee) return;

        const employee = allEmployees.find(emp => emp.employeeId === selectedEmployee);
        if (!employee) return;

        try {
            setAddingMember(true);
            await projectAPI.addMember(id, {
                employeeId: employee.employeeId,
                employeeName: `${employee.firstName} ${employee.lastName}`,
                role: memberRole
            });

            // Refresh project and members
            const [updatedProject, updatedMembers] = await Promise.all([
                projectAPI.getById(id),
                projectAPI.getMembers(id)
            ]);
            setProject(updatedProject);
            setMembers(updatedMembers);

            setShowAddMember(false);
            setSelectedEmployee('');
            setMemberRole('DEVELOPER');
        } catch (err) {
            console.error('Error adding member:', err);
            alert('Failed to add member: ' + (err.response?.data?.message || err.message));
        } finally {
            setAddingMember(false);
        }
    };

    const handleRemoveMember = async (employeeId) => {
        if (!window.confirm('Are you sure you want to remove this member from the project?')) {
            return;
        }

        try {
            await projectAPI.removeMember(id, employeeId);

            // Refresh project and members
            const [updatedProject, updatedMembers] = await Promise.all([
                projectAPI.getById(id),
                projectAPI.getMembers(id)
            ]);
            setProject(updatedProject);
            setMembers(updatedMembers);
        } catch (err) {
            console.error('Error removing member:', err);
            alert('Failed to remove member: ' + (err.response?.data?.message || err.message));
        }
    };

    const getStatusStyles = (status) => {
        const styles = {
            'ACTIVE': 'bg-green-100 text-green-800 border-green-200',
            'PLANNED': 'bg-blue-100 text-blue-800 border-blue-200',
            'ON_HOLD': 'bg-yellow-100 text-yellow-800 border-yellow-200',
            'COMPLETED': 'bg-gray-100 text-gray-800 border-gray-200',
            'CANCELLED': 'bg-red-100 text-red-800 border-red-200'
        };
        return styles[status] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    const getPriorityStyles = (priority) => {
        const styles = {
            'HIGH': 'text-red-600 bg-red-50',
            'MEDIUM': 'text-yellow-600 bg-yellow-50',
            'LOW': 'text-green-600 bg-green-50'
        };
        return styles[priority] || 'text-gray-600 bg-gray-50';
    };

    const getManagerName = (managerId) => {
        if (!managerId) return 'Not Assigned';
        const emp = allEmployees.find(e => e.employeeId === managerId);
        return emp ? `${emp.firstName} ${emp.lastName}` : managerId;
    };

    if (loading) return <LoadingSpinner />;

    if (error || !project) {
        return (
            <div className="max-w-5xl mx-auto p-8">
                <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-red-800 mb-2">Project Not Found</h3>
                    <p className="text-red-600 mb-6">{error || 'The project you are looking for does not exist.'}</p>
                    <button
                        onClick={() => navigate('/tasks/projects')}
                        className="px-6 py-2 bg-white border border-red-200 text-red-700 rounded-2xl hover:bg-red-100 transition-colors"
                    >
                        Return to Projects
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div className="flex items-center">
                    <button
                        onClick={() => navigate('/tasks/projects')}
                        className="p-2 mr-4 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
                    >
                        <ChevronLeft className="h-6 w-6" />
                    </button>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
                            <span className={`px-3 py-0.5 rounded-full text-xs font-bold border ${getStatusStyles(project.status)}`}>
                                {project.status}
                            </span>
                        </div>
                        <p className="text-gray-500 text-sm flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            Project ID: {project.id} • Created on {new Date(project.startDate).toLocaleDateString()}
                        </p>
                    </div>
                </div>

                {isAdmin && (
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate(`/tasks/projects/edit/${id}`)}
                            className="flex items-center px-4 py-2 bg-white border border-gray-200 text-gray-700 font-medium rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Project
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="flex items-center px-4 py-2 bg-red-50 text-red-600 font-medium rounded-2xl hover:bg-red-100 transition-all border border-red-100 disabled:opacity-50"
                        >
                            <Trash2 className="h-4 w-4 mr-2" />
                            {deleting ? 'Deleting...' : 'Delete Project'}
                        </button>
                    </div>
                )}

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details and Tasks */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Project Overview Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-50 bg-gray-50/30">
                            <h2 className="text-lg font-bold text-gray-800 flex items-center">
                                <FileText className="h-5 w-5 mr-2 text-blue-500" />
                                Project Overview
                            </h2>
                        </div>
                        <div className="p-6">
                            <div className="prose prose-blue max-w-none text-gray-600">
                                {project.description || 'No description provided for this project.'}
                            </div>
                        </div>
                    </div>

                    {/* Tasks Section */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                            <h2 className="text-lg font-bold text-gray-800 flex items-center">
                                <ListTodo className="h-5 w-5 mr-2 text-purple-500" />
                                Project Tasks ({tasks.length})
                            </h2>
                            {isAdmin && (
                                <button
                                    onClick={() => navigate('/tasks/new', { state: { projectId: project.id, projectName: project.name } })}
                                    className="text-blue-600 hover:text-blue-800 text-sm font-bold flex items-center"
                                >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Task
                                </button>
                            )}
                        </div>
                        <div className="divide-y divide-gray-50">
                            {tasks.length > 0 ? (
                                tasks.map((task) => (
                                    <div
                                        key={task.id}
                                        className="p-4 hover:bg-gray-50 transition-colors cursor-pointer group"
                                        onClick={() => navigate(`/tasks/${task.id}`)}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${task.status === 'COMPLETED' ? 'bg-green-50' : 'bg-gray-100'}`}>
                                                    <CheckCircle2 className={`h-4 w-4 ${task.status === 'COMPLETED' ? 'text-green-500' : 'text-gray-400'}`} />
                                                </div>
                                                <div>
                                                    <p className={`font-medium ${task.status === 'COMPLETED' ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                                                        {task.title}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getPriorityStyles(task.priority)}`}>
                                                            {task.priority}
                                                        </span>
                                                        <span className="text-[10px] text-gray-400 uppercase tracking-wider">
                                                            {task.status.replace('_', ' ')}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button className="p-2 text-gray-300 group-hover:text-gray-600 transition-colors">
                                                <MoreHorizontal className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-12 text-center text-gray-400">
                                    <ListTodo className="h-12 w-12 mx-auto mb-3 opacity-20" />
                                    <p>No tasks found for this project yet.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Key Stats and Info */}
                <div className="space-y-8">
                    {/* Progress Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider">Completion</h3>
                            <BarChart3 className="h-5 w-5 text-blue-500" />
                        </div>
                        <div className="flex items-end justify-between mb-2">
                            <span className="text-3xl font-bold text-gray-900">{project.progress || 0}%</span>
                            <span className="text-sm text-gray-500 mb-1">Target: 100%</span>
                        </div>
                        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-500 rounded-full transition-all duration-1000"
                                style={{ width: `${project.progress || 0}%` }}
                            ></div>
                        </div>
                    </div>

                    {/* Team Members Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-gray-50/30">
                            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Project Team</h3>
                            {isAdmin && (
                                <button
                                    onClick={() => setShowAddMember(true)}
                                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Add Member"
                                >
                                    <UserPlus className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                        <div className="p-4 space-y-4">
                            {members.length > 0 ? (
                                members.map((member) => (
                                    <div key={member.id} className="flex items-center justify-between group">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                                                {member.employeeName?.charAt(0) || 'U'}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900">{member.employeeName}</p>
                                                <p className="text-[10px] text-gray-500 flex items-center">
                                                    <Briefcase className="h-3 w-3 mr-1" />
                                                    {member.role || 'Member'}
                                                </p>
                                            </div>
                                        </div>
                                        {isAdmin && (
                                            <button
                                                onClick={() => handleRemoveMember(member.employeeId)}
                                                className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                                title="Remove Member"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className="py-4 text-center text-gray-400 text-sm italic">
                                    No team members yet
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Metadata Card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-4 border-b border-gray-50 bg-gray-50/30">
                            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Project Details</h3>
                        </div>
                        <div className="p-4 space-y-4">
                            <div className="flex justify-between">
                                <span className="text-gray-500 text-sm">Manager</span>
                                <span className="text-gray-900 text-sm font-medium flex items-center">
                                    <User className="h-4 w-4 mr-1.5 text-gray-400" />
                                    {getManagerName(project.manager)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500 text-sm">Priority</span>
                                <span className={`text-sm font-bold px-2 py-0.5 rounded-lg ${getPriorityStyles(project.priority)}`}>
                                    {project.priority}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500 text-sm">Start Date</span>
                                <span className="text-gray-900 text-sm font-medium">
                                    {new Date(project.startDate).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500 text-sm">End Date</span>
                                <span className="text-gray-900 text-sm font-medium">
                                    {new Date(project.endDate).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-gray-50">
                                <span className="text-gray-500 text-sm font-bold">Budget</span>
                                <span className="text-gray-900 text-sm font-bold">
                                    ${project.budget ? project.budget.toLocaleString() : '0.00'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Member Modal */}
            {showAddMember && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <h3 className="text-lg font-bold text-gray-900 flex items-center">
                                <UserPlus className="h-5 w-5 mr-2 text-blue-600" />
                                Add Team Member
                            </h3>
                            <button
                                onClick={() => setShowAddMember(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <form onSubmit={handleAddMember} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Select Employee</label>
                                <select
                                    required
                                    value={selectedEmployee}
                                    onChange={(e) => setSelectedEmployee(e.target.value)}
                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                >
                                    <option value="">Choose an employee...</option>
                                    {allEmployees
                                        .filter(emp => !members.some(m => m.employeeId === emp.employeeId))
                                        .map(emp => (
                                            <option key={emp.employeeId} value={emp.employeeId}>
                                                {emp.firstName} {emp.lastName} ({emp.employeeId})
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Project Role</label>
                                <select
                                    required
                                    value={memberRole}
                                    onChange={(e) => setMemberRole(e.target.value)}
                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                >
                                    <option value="DEVELOPER">Developer</option>
                                    <option value="DESIGNER">Designer</option>
                                    <option value="MANAGER">Manager</option>
                                    <option value="QA">Quality Assurance</option>
                                    <option value="PARTICIPANT">Participant</option>
                                </select>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowAddMember(false)}
                                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={addingMember || !selectedEmployee}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 disabled:opacity-50"
                                >
                                    {addingMember ? 'Adding...' : 'Add Member'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProjectDetail;
