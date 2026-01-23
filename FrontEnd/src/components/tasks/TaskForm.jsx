import { AlertCircle, FileText, Flag, Tag, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { projectAPI } from '../../api/projects';
import { tasksAPI } from '../../api/tasks';

const TaskForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        employeeId: '',
        priority: 'MEDIUM',
        status: 'PENDING',
        category: '',
        dueDate: '',
        startDate: '',
        estimatedHours: '',
        progressPercentage: 0,
        tags: '',
        projectId: '',
        projectName: '',
    });

    const [employees, setEmployees] = useState([]);
    const [allEmployees, setAllEmployees] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const location = useLocation();

    useEffect(() => {
        fetchEmployees();
        fetchProjects();

        if (isEditMode) {
            fetchTask();
        }
    }, [id]);

    useEffect(() => {
        // Handle pre-filling from navigation state
        if (!isEditMode && location.state && projects.length > 0) {
            const { projectId, projectName } = location.state;
            if (projectId) {
                setFormData(prev => ({
                    ...prev,
                    projectId: projectId.toString(),
                    projectName: projectName || prev.projectName
                }));
            }
        }
    }, [isEditMode, location.state, projects]);

    const fetchEmployees = async () => {
        try {
            const data = await employeesAPI.getAll();
            const activeEmps = data.filter(emp => emp.status === 'ACTIVE');
            setEmployees(activeEmps);
            setAllEmployees(activeEmps);
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const fetchProjects = async () => {
        try {
            const data = await projectAPI.getAll();
            setProjects(data);
        } catch (error) {
            console.error('Error fetching projects:', error);
        }
    };

    const fetchTask = async () => {
        try {
            setLoading(true);
            const task = await tasksAPI.getById(id);
            setFormData({
                ...task,
                projectId: task.projectId ? task.projectId.toString() : ''
            });
        } catch (error) {
            console.error('Error fetching task:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter employees when project changes
    useEffect(() => {
        const filterMembers = async () => {
            if (formData.projectId && allEmployees.length > 0) {
                try {
                    const members = await projectAPI.getMembers(formData.projectId);
                    const memberIds = members.map(m => m.employeeId);
                    const filtered = allEmployees.filter(emp => memberIds.includes(emp.employeeId));
                    setEmployees(filtered);

                    // If current assignee is not in filtered list, clear it
                    if (formData.employeeId && !memberIds.includes(formData.employeeId)) {
                        setFormData(prev => ({ ...prev, employeeId: '' }));
                    }
                } catch (error) {
                    console.error('Error filtering project members:', error);
                    setEmployees(allEmployees);
                }
            } else {
                setEmployees(allEmployees);
            }
        };

        filterMembers();
    }, [formData.projectId, allEmployees]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'projectId') {
            const selectedProject = projects.find(p => p.id.toString() === value);
            setFormData(prev => ({
                ...prev,
                projectId: value,
                projectName: selectedProject ? selectedProject.name : ''
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }

        // Clear error for this field
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) newErrors.title = 'Title is required';
        if (!formData.employeeId) newErrors.employeeId = 'Assignee is required';

        if (formData.startDate && formData.dueDate) {
            const start = new Date(formData.startDate);
            const due = new Date(formData.dueDate);
            if (start > due) {
                newErrors.dueDate = 'Due date must be after start date';
            }
        }

        if (formData.estimatedHours && (formData.estimatedHours < 0 || formData.estimatedHours > 1000)) {
            newErrors.estimatedHours = 'Estimated hours must be between 0 and 1000';
        }

        if (formData.progressPercentage && (formData.progressPercentage < 0 || formData.progressPercentage > 100)) {
            newErrors.progressPercentage = 'Progress must be between 0 and 100';
        }

        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const validationErrors = validateForm();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }

        try {
            setLoading(true);

            if (isEditMode) {
                await tasksAPI.update(id, formData);
            } else {
                await tasksAPI.create(formData);
            }

            // Redirect back to project if we came from one
            if (location.state?.projectId) {
                navigate(`/tasks/projects/${location.state.projectId}`);
            } else {
                navigate('/tasks');
            }
        } catch (error) {
            console.error('Error saving task:', error);
            alert('Error saving task. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const categories = [
        'DEVELOPMENT', 'TESTING', 'DOCUMENTATION', 'DESIGN',
        'RESEARCH', 'MEETING', 'SUPPORT', 'TRAINING', 'OTHER'
    ];

    if (loading && isEditMode) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">
                    {isEditMode ? 'Edit Task' : 'Create New Task'}
                </h1>
                <p className="text-gray-600">
                    {isEditMode ? 'Update task information' : 'Create a new task and assign it to an employee'}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6 pb-2 border-b flex items-center">
                        <FileText className="h-5 w-5 mr-2 text-blue-600" />
                        Task Information
                    </h2>

                    <div className="space-y-6">
                        {/* Title */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Task Title *
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.title ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="Enter task title"
                                required
                            />
                            {errors.title && (
                                <p className="mt-1 text-sm text-red-600">{errors.title}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Describe the task in detail..."
                            />
                        </div>
                    </div>
                </div>

                {/* Assignment & Details */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6 pb-2 border-b flex items-center">
                        <Users className="h-5 w-5 mr-2 text-blue-600" />
                        Assignment & Details
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Assignee */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Assign To *
                            </label>
                            <select
                                name="employeeId"
                                value={formData.employeeId}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.employeeId ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                required
                            >
                                <option value="">Select Employee</option>
                                {employees.map(emp => (
                                    <option key={emp.employeeId} value={emp.employeeId}>
                                        {emp.firstName} {emp.lastName} ({emp.department})
                                    </option>
                                ))}
                            </select>
                            {errors.employeeId && (
                                <p className="mt-1 text-sm text-red-600">{errors.employeeId}</p>
                            )}
                        </div>

                        {/* Priority */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Priority
                            </label>
                            <div className="flex space-x-2">
                                {[
                                    { value: 'LOW', label: 'Low', color: 'bg-gray-100 text-gray-800' },
                                    { value: 'MEDIUM', label: 'Medium', color: 'bg-blue-100 text-blue-800' },
                                    { value: 'HIGH', label: 'High', color: 'bg-orange-100 text-orange-800' },
                                    { value: 'CRITICAL', label: 'Critical', color: 'bg-red-100 text-red-800' },
                                ].map(priority => (
                                    <button
                                        key={priority.value}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, priority: priority.value })}
                                        className={`flex-1 px-4 py-2 rounded-lg border transition-colors duration-200 ${formData.priority === priority.value
                                            ? `${priority.color} border-transparent`
                                            : 'border-gray-300 hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="flex items-center justify-center">
                                            <Flag className={`h-4 w-4 mr-2 ${formData.priority === priority.value ? 'opacity-100' : 'opacity-50'
                                                }`} />
                                            {priority.label}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Category
                            </label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => (
                                    <option key={cat} value={cat}>
                                        {cat}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="PENDING">Pending</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="ON_HOLD">On Hold</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>

                        {/* Dates */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Start Date
                            </label>
                            <input
                                type="date"
                                name="startDate"
                                value={formData.startDate}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Due Date
                            </label>
                            <input
                                type="date"
                                name="dueDate"
                                value={formData.dueDate}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.dueDate ? 'border-red-500' : 'border-gray-300'
                                    }`}
                            />
                            {errors.dueDate && (
                                <p className="mt-1 text-sm text-red-600">{errors.dueDate}</p>
                            )}
                        </div>

                        {/* Time Estimates */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Estimated Hours
                            </label>
                            <input
                                type="number"
                                name="estimatedHours"
                                value={formData.estimatedHours}
                                onChange={handleChange}
                                min="0"
                                max="1000"
                                step="0.5"
                                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.estimatedHours ? 'border-red-500' : 'border-gray-300'
                                    }`}
                                placeholder="e.g., 8.5"
                            />
                            {errors.estimatedHours && (
                                <p className="mt-1 text-sm text-red-600">{errors.estimatedHours}</p>
                            )}
                        </div>

                        {/* Progress */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Progress (%)
                            </label>
                            <div className="flex items-center space-x-4">
                                <input
                                    type="range"
                                    name="progressPercentage"
                                    value={formData.progressPercentage}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    step="5"
                                    className="flex-1"
                                />
                                <span className="w-16 text-center font-medium">
                                    {formData.progressPercentage}%
                                </span>
                            </div>
                            {errors.progressPercentage && (
                                <p className="mt-1 text-sm text-red-600">{errors.progressPercentage}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Additional Information */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6 pb-2 border-b flex items-center">
                        <Tag className="h-5 w-5 mr-2 text-blue-600" />
                        Additional Information
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Tags */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tags
                            </label>
                            <input
                                type="text"
                                name="tags"
                                value={formData.tags}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="Enter comma-separated tags (e.g., urgent, frontend, bug)"
                            />
                            <p className="mt-1 text-sm text-gray-500">
                                Separate tags with commas
                            </p>
                        </div>

                        {/* Project Selection */}
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Project
                            </label>
                            <select
                                name="projectId"
                                value={formData.projectId}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="">No Project (All Employees)</option>
                                {projects.map(project => (
                                    <option key={project.id} value={project.id.toString()}>
                                        {project.name}
                                    </option>
                                ))}
                            </select>
                            <p className="mt-1 text-sm text-gray-500">
                                Selecting a project will filter the assignee list to members of that project.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Important Notes */}
                <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
                    <div className="flex items-start">
                        <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-semibold text-yellow-800 mb-2">Important Notes</h3>
                            <ul className="text-yellow-700 text-sm space-y-1">
                                <li>• Tasks marked as "Completed" will be archived after 30 days</li>
                                <li>• High and Critical priority tasks send notifications to assignees</li>
                                <li>• Due date reminders are sent 2 days before deadline</li>
                                <li>• Tasks can be reassigned at any time</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-4">
                    <button
                        type="button"
                        onClick={() => navigate('/tasks')}
                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                        {loading ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Saving...
                            </>
                        ) : (
                            isEditMode ? 'Update Task' : 'Create Task'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default TaskForm;