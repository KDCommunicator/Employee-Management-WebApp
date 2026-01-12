import {
    AlertCircle,
    ArrowLeft,
    Save,
    Star,
    Target,
    User
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { performanceAPI } from '../../api/performance';
import LoadingSpinner from '../common/LoadingSpinner';

const PerformanceForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEditMode);
    const [employees, setEmployees] = useState([]);
    const [error, setError] = useState(null);

    const initialFormState = {
        employeeId: '',
        reviewPeriod: 'Q1',
        reviewDate: new Date().toISOString().split('T')[0],
        reviewerId: '',
        reviewerName: '',
        qualityOfWork: 3,
        productivity: 3,
        attendancePunctuality: 3,
        teamwork: 3,
        communication: 3,
        initiative: 3,
        problemSolving: 3,
        adaptability: 3,
        technicalSkills: 3,
        overallRating: 3,
        strengths: '',
        areasForImprovement: '',
        goals: '',
        comments: '',
        reviewStatus: 'PENDING',
        nextReviewDate: ''
    };

    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const emps = await employeesAPI.getAll();
                setEmployees(Array.isArray(emps) ? emps : []);

                if (isEditMode) {
                    const review = await performanceAPI.getById(id);
                    setFormData({
                        ...review,
                        reviewDate: review.reviewDate ? review.reviewDate.split('T')[0] : '',
                        nextReviewDate: review.nextReviewDate ? review.nextReviewDate.split('T')[0] : ''
                    });
                }
            } catch (err) {
                console.error('Error loading data:', err);
                setError('Failed to load required data.');
            } finally {
                setFetching(false);
            }
        };

        loadInitialData();
    }, [id, isEditMode]);

    const handleRatingChange = (field, value) => {
        const newRating = parseFloat(value);
        const newFormData = { ...formData, [field]: newRating };

        // Auto-calculate overall rating
        const ratingFields = [
            'qualityOfWork', 'productivity', 'attendancePunctuality',
            'teamwork', 'communication', 'initiative',
            'problemSolving', 'adaptability', 'technicalSkills'
        ];

        const sum = ratingFields.reduce((acc, f) => acc + (f === field ? newRating : formData[f]), 0);
        newFormData.overallRating = parseFloat((sum / ratingFields.length).toFixed(1));

        setFormData(newFormData);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            setError(null);

            if (isEditMode) {
                await performanceAPI.update(id, formData);
            } else {
                await performanceAPI.create(formData);
            }

            navigate('/performance');
        } catch (err) {
            console.error('Error saving review:', err);
            setError('Failed to save performance review. Please check all required fields.');
        } finally {
            setLoading(false);
        }
    };

    const ratingCategories = [
        { field: 'qualityOfWork', label: 'Quality of Work' },
        { field: 'productivity', label: 'Productivity' },
        { field: 'attendancePunctuality', label: 'Attendance & Punctuality' },
        { field: 'teamwork', label: 'Teamwork' },
        { field: 'communication', label: 'Communication' },
        { field: 'initiative', label: 'Initiative' },
        { field: 'problemSolving', label: 'Problem Solving' },
        { field: 'adaptability', label: 'Adaptability' },
        { field: 'technicalSkills', label: 'Technical Skills' },
    ];

    if (fetching) return <LoadingSpinner />;

    return (
        <div className="max-w-4xl mx-auto px-4 py-6">
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center">
                    <button
                        onClick={() => navigate('/performance')}
                        className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">
                            {isEditMode ? 'Edit Performance Review' : 'Create New Performance Review'}
                        </h1>
                        <p className="text-gray-600">Enter evaluation details and feedback</p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-md flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-red-700">{error}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Section 1: General Info */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
                        <User className="h-5 w-5 mr-4 text-blue-500" />
                        General Information
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Employee *</label>
                            <select
                                name="employeeId"
                                value={formData.employeeId}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="">Select Employee</option>
                                {employees.map(emp => (
                                    <option key={emp.employeeId} value={emp.employeeId}>
                                        {emp.firstName} {emp.lastName} ({emp.employeeId})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Review Period *</label>
                            <select
                                name="reviewPeriod"
                                value={formData.reviewPeriod}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                                <option value="Q1">Q1 (Jan - Mar)</option>
                                <option value="Q2">Q2 (Apr - Jun)</option>
                                <option value="Q3">Q3 (Jul - Sep)</option>
                                <option value="Q4">Q4 (Oct - Dec)</option>
                                <option value="ANNUAL">Annual Review</option>
                                <option value="PROBATION">Probation End</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Review Date *</label>
                            <input
                                type="date"
                                name="reviewDate"
                                value={formData.reviewDate}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Reviewer Name</label>
                            <input
                                type="text"
                                name="reviewerName"
                                value={formData.reviewerName}
                                onChange={handleChange}
                                placeholder="Enter reviewer name"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Section 2: Ratings */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
                        <Star className="h-5 w-5 mr-4 text-yellow-500" />
                        Performance Ratings (1-5)
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6">
                        {ratingCategories.map(cat => (
                            <div key={cat.field}>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-medium text-gray-700">{cat.label}</label>
                                    <span className="text-sm font-bold text-blue-600">{formData[cat.field]}</span>
                                </div>
                                <input
                                    type="range"
                                    min="1"
                                    max="5"
                                    step="0.5"
                                    value={formData[cat.field]}
                                    onChange={(e) => handleRatingChange(cat.field, e.target.value)}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                                />
                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                    <span>Poor</span>
                                    <span>Excellent</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                        <div>
                            <h3 className="font-bold text-gray-800">Overall Rating</h3>
                            <p className="text-xs text-gray-500">Auto-calculated average</p>
                        </div>
                        <div className="text-3xl font-bold text-blue-600">
                            {formData.overallRating.toFixed(1)}
                        </div>
                    </div>
                </div>

                {/* Section 3: Feedback */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
                        <Target className="h-5 w-5 mr-4 text-green-500" />
                        Feedback & Development
                    </h2>
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Strengths</label>
                            <textarea
                                name="strengths"
                                value={formData.strengths}
                                onChange={handleChange}
                                rows="3"
                                placeholder="What are the key strengths demonstrated during this period?"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Areas for Improvement</label>
                            <textarea
                                name="areasForImprovement"
                                value={formData.areasForImprovement}
                                onChange={handleChange}
                                rows="3"
                                placeholder="What areas need focus for growth and improvement?"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Goals for Next Period</label>
                            <textarea
                                name="goals"
                                value={formData.goals}
                                onChange={handleChange}
                                rows="3"
                                placeholder="What should be the focus goals for the next evaluation period?"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Overall Comments</label>
                            <textarea
                                name="comments"
                                value={formData.comments}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Any additional performance notes or context..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                            ></textarea>
                        </div>
                    </div>
                </div>

                {/* Status & Actions */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center space-x-4">
                        <label className="text-sm font-medium text-gray-700">Status:</label>
                        <select
                            name="reviewStatus"
                            value={formData.reviewStatus}
                            onChange={handleChange}
                            className={`px-3 py-1 rounded-full text-sm font-medium border-0 focus:ring-2 focus:ring-blue-500 ${formData.reviewStatus === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                formData.reviewStatus === 'APPROVED' ? 'bg-purple-100 text-purple-800' :
                                    'bg-yellow-100 text-yellow-800'
                                }`}
                        >
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="APPROVED">Approved</option>
                        </select>
                    </div>

                    <div className="flex space-x-4">
                        <button
                            type="button"
                            onClick={() => navigate('/performance')}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50"
                        >
                            {loading ? (
                                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                            ) : (
                                <Save className="h-5 w-5 mr-2" />
                            )}
                            {isEditMode ? 'Update Review' : 'Save Review'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default PerformanceForm;