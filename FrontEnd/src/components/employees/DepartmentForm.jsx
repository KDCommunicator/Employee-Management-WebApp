import {
    ArrowLeft,
    Building,
    Save,
    X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { departmentsAPI } from '../../api/departments';
import { employeesAPI } from '../../api/employees';
import LoadingSpinner from '../common/LoadingSpinner';

const DepartmentForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(isEditMode);
    const [submitting, setSubmitting] = useState(false);
    const [employees, setEmployees] = useState([]);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        code: '',
        managerId: '',
        location: '',
        budget: '',
        status: 'ACTIVE',
        description: ''
    });

    useEffect(() => {
        fetchInitialData();
    }, [id]);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            setError(null);

            const empData = await employeesAPI.getAll();
            setEmployees(Array.isArray(empData) ? empData : (empData.content || []));

            if (isEditMode) {
                const deptData = await departmentsAPI.getById(id);
                setFormData({
                    name: deptData.name || '',
                    code: deptData.code || '',
                    managerId: deptData.managerId || '',
                    location: deptData.location || '',
                    budget: deptData.budget || '',
                    status: deptData.status || 'ACTIVE',
                    description: deptData.description || ''
                });
            }
        } catch (err) {
            console.error('Error fetching department data:', err);
            setError('Failed to load department information.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            if (isEditMode) {
                await departmentsAPI.update(id, formData);
            } else {
                await departmentsAPI.create(formData);
            }
            navigate('/employees/departments');
        } catch (err) {
            console.error('Error saving department:', err);
            setError(err.response?.data?.message || 'Failed to save department. Please check your input.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ArrowLeft className="h-6 w-6 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            {isEditMode ? 'Edit Department' : 'Add New Department'}
                        </h1>
                        <p className="text-gray-600">
                            {isEditMode ? `Updating ${formData.name}` : 'Create a new organizational unit'}
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex justify-between items-center">
                    <p>{error}</p>
                    <button onClick={() => setError(null)}>
                        <X className="h-5 w-5" />
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white shadow-sm rounded-2xl overflow-hidden border border-gray-100">
                <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Basic Info Section */}
                        <div className="md:col-span-2 flex items-center space-x-2 pb-2 border-b border-gray-100">
                            <Building className="h-5 w-5 text-blue-600" />
                            <h2 className="text-lg font-semibold text-gray-800">Basic Information</h2>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Department Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Engineering"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Department Code <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                required
                                placeholder="e.g. ENG-001"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Department Manager
                            </label>
                            <select
                                name="managerId"
                                value={formData.managerId}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
                            >
                                <option value="">Select Manager</option>
                                {employees.map(emp => (
                                    <option key={emp.id} value={emp.id}>
                                        {emp.firstName} {emp.lastName} ({emp.employeeId})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
                            >
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="ARCHIVED">Archived</option>
                            </select>
                        </div>

                        {/* Location and Budget Section */}
                        <div className="md:col-span-2 pt-4">
                            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Location & Resources</h3>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Location
                            </label>
                            <input
                                type="text"
                                name="location"
                                value={formData.location}
                                onChange={handleChange}
                                placeholder="e.g. Head Office, Floor 4"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Annual Budget ($)
                            </label>
                            <input
                                type="number"
                                name="budget"
                                value={formData.budget}
                                onChange={handleChange}
                                placeholder="0.00"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            />
                        </div>

                        <div className="md:col-span-2 space-y-2">
                            <label className="block text-sm font-medium text-gray-700">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="4"
                                placeholder="Describe the responsibilities and goals of this department..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                            ></textarea>
                        </div>
                    </div>
                </div>

                {/* Form Footer */}
                <div className="px-8 py-4 bg-gray-50 flex items-center justify-end space-x-4">
                    <button
                        type="button"
                        onClick={() => navigate('/employees/departments')}
                        className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-100 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className={`flex items-center px-8 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {submitting ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="h-5 w-5 mr-2" />
                                {isEditMode ? 'Update Department' : 'Create Department'}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default DepartmentForm;
