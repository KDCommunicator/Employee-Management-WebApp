import {
    ArrowLeft,
    Briefcase,
    Save,
    X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { departmentsAPI } from '../../api/departments';
import { positionsAPI } from '../../api/positions';
import LoadingSpinner from '../common/LoadingSpinner';

const PositionForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(isEditMode);
    const [submitting, setSubmitting] = useState(false);
    const [departments, setDepartments] = useState([]);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        title: '',
        departmentId: '',
        employmentType: 'FULL_TIME',
        salaryRangeMin: '',
        salaryRangeMax: '',
        level: '',
        status: 'OPEN',
        salaryGrade: '',
        description: '',
        requirements: '',
        responsibilities: ''
    });

    useEffect(() => {
        fetchInitialData();
    }, [id]);

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            setError(null);

            const deptData = await departmentsAPI.getAll();
            setDepartments(Array.isArray(deptData) ? deptData : (deptData.content || []));

            if (isEditMode) {
                const posData = await positionsAPI.getById(id);
                setFormData({
                    title: posData.title || '',
                    departmentId: posData.departmentId || '',
                    employmentType: posData.employmentType || 'FULL_TIME',
                    salaryRangeMin: posData.salaryRangeMin || '',
                    salaryRangeMax: posData.salaryRangeMax || '',
                    level: posData.level || '',
                    status: posData.status || 'OPEN',
                    salaryGrade: posData.salaryGrade || '',
                    description: posData.description || '',
                    requirements: posData.requirements || '',
                    responsibilities: posData.responsibilities || ''
                });
            }
        } catch (err) {
            console.error('Error fetching position data:', err);
            setError('Failed to load position information.');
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
                await positionsAPI.update(id, formData);
            } else {
                await positionsAPI.create(formData);
            }
            navigate('/employees/positions');
        } catch (err) {
            console.error('Error saving position:', err);
            setError(err.response?.data?.message || 'Failed to save position. Please check your input.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    const employmentTypes = [
        { value: 'FULL_TIME', label: 'Full-time' },
        { value: 'PART_TIME', label: 'Part-time' },
        { value: 'CONTRACT', label: 'Contract' },
        { value: 'INTERN', label: 'Intern' },
        { value: 'FREELANCE', label: 'Freelance' }
    ];

    const statusOptions = [
        { value: 'OPEN', label: 'Open' },
        { value: 'FILLED', label: 'Filled' },
        { value: 'ON_HOLD', label: 'On Hold' }
    ];

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors font-semibold text-gray-800"
                    >
                        <ArrowLeft className="h-6 w-6 text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            {isEditMode ? 'Edit Position' : 'Create New Position'}
                        </h1>
                        <p className="text-gray-600">
                            {isEditMode ? `Updating ${formData.title}` : 'Define a new role in the organization'}
                        </p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex justify-between items-center animate-in fade-in slide-in-from-top-4 duration-300">
                    <p>{error}</p>
                    <button onClick={() => setError(null)}>
                        <X className="h-5 w-5" />
                    </button>
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Section Header */}
                        <div className="md:col-span-2 flex items-center space-x-2 pb-2 border-b-2 border-blue-50">
                            <Briefcase className="h-5 w-5 text-blue-600" />
                            <h2 className="text-lg font-bold text-gray-800">Position Details</h2>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Position Title <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="e.g. Senior Product Manager"
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Department <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="departmentId"
                                value={formData.departmentId}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none bg-white font-medium"
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Employment Type <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="employmentType"
                                value={formData.employmentType}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none bg-white"
                            >
                                {employmentTypes.map(type => (
                                    <option key={type.value} value={type.value}>{type.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Seniority Level
                            </label>
                            <input
                                type="text"
                                name="level"
                                value={formData.level}
                                onChange={handleChange}
                                placeholder="e.g. Senior (Level 5)"
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Recruitment Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none bg-white"
                            >
                                {statusOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Salary Grade Name <span className="text-xs font-normal text-gray-500">(Auto-creates Salary Structure)</span>
                            </label>
                            <input
                                type="text"
                                name="salaryGrade"
                                value={formData.salaryGrade}
                                onChange={handleChange}
                                placeholder="e.g. GRADE-A, Level 1"
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                            />
                        </div>

                        <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Min Salary ($)
                                </label>
                                <input
                                    type="number"
                                    name="salaryRangeMin"
                                    value={formData.salaryRangeMin}
                                    onChange={handleChange}
                                    placeholder="0"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Max Salary ($)
                                </label>
                                <input
                                    type="number"
                                    name="salaryRangeMax"
                                    value={formData.salaryRangeMax}
                                    onChange={handleChange}
                                    placeholder="0"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-2 space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Description
                            </label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Provide a brief overview of the role..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none resize-none"
                            ></textarea>
                        </div>

                        <div className="md:col-span-2 space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Requirements
                            </label>
                            <textarea
                                name="requirements"
                                value={formData.requirements}
                                onChange={handleChange}
                                rows="3"
                                placeholder="List required skills, education, and experience..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none resize-none"
                            ></textarea>
                        </div>

                        <div className="md:col-span-2 space-y-2">
                            <label className="block text-sm font-semibold text-gray-700">
                                Responsibilities
                            </label>
                            <textarea
                                name="responsibilities"
                                value={formData.responsibilities}
                                onChange={handleChange}
                                rows="3"
                                placeholder="List key duties and performance expectations..."
                                className="w-full px-4 py-3 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 transition-all outline-none resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                <div className="px-8 py-6 bg-gray-50 flex items-center justify-end space-x-4 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={() => navigate('/employees/positions')}
                        className="px-6 py-3 border-2 border-gray-200 rounded-2xl text-gray-700 font-bold hover:bg-gray-100 hover:border-gray-300 transition-all outline-none"
                    >
                        Discard Changes
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className={`group flex items-center px-10 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 active:scale-95 transition-all outline-none ${submitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                    >
                        {submitting ? (
                            <>
                                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
                                {isEditMode ? 'Save Changes' : 'Publish Position'}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default PositionForm;
