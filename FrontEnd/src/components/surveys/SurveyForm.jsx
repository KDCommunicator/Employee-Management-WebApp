import { AlertCircle, ChevronLeft, Plus, Save, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { surveysAPI } from '../../api/surveys';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const SurveyForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const isEditMode = !!id;

    const [loading, setLoading] = useState(isEditMode);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!isAdmin && !loading) {
            navigate('/surveys');
        }
    }, [isAdmin, loading, navigate]);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        surveyType: 'GENERAL',
        status: 'DRAFT',
        expiresAt: '',
        questions: []
    });

    const surveyTypes = [
        { id: 'GENERAL', label: 'General' },
        { id: 'EMPLOYEE_SATISFACTION', label: 'Employee Satisfaction' },
        { id: 'FEEDBACK', label: 'Feedback' },
        { id: 'PERFORMANCE', label: 'Performance' },
        { id: 'TRAINING', label: 'Training' },
    ];

    useEffect(() => {
        if (isEditMode) {
            fetchSurvey();
        }
    }, [id]);

    const fetchSurvey = async () => {
        try {
            const data = await surveysAPI.getById(id);
            let parsedQuestions = [];
            try {
                parsedQuestions = data.questions ? JSON.parse(data.questions) : [];
            } catch (e) {
                console.error("Error parsing questions JSON", e);
                parsedQuestions = [];
            }

            setFormData({
                title: data.title || '',
                description: data.description || '',
                surveyType: data.surveyType || 'GENERAL',
                status: data.status || 'DRAFT',
                expiresAt: data.expiresAt ? data.expiresAt.split('T')[0] : '',
                questions: parsedQuestions
            });
        } catch (err) {
            console.error('Error fetching survey:', err);
            setError('Failed to load survey data.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleQuestionChange = (id, value) => {
        setFormData(prev => ({
            ...prev,
            questions: prev.questions.map(q =>
                q.id === id ? { ...q, text: value } : q
            )
        }));
    };

    const addQuestion = () => {
        setFormData(prev => ({
            ...prev,
            questions: [
                ...prev.questions,
                { id: Date.now(), text: '', type: 'TEXT' }
            ]
        }));
    };

    const removeQuestion = (id) => {
        setFormData(prev => ({
            ...prev,
            questions: prev.questions.filter(q => q.id !== id)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            setError(null);

            const payload = {
                ...formData,
                questions: JSON.stringify(formData.questions)
            };

            if (isEditMode) {
                await surveysAPI.update(id, payload);
            } else {
                await surveysAPI.create(payload);
            }

            navigate('/surveys');
        } catch (err) {
            console.error('Error saving survey:', err);
            setError(err.response?.data?.message || 'Failed to save survey. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-4xl mx-auto">
            <button
                onClick={() => navigate('/surveys')}
                className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
                <ChevronLeft className="h-5 w-5 mr-1" />
                Back to Surveys
            </button>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                    <h2 className="text-xl font-bold text-gray-800">
                        {isEditMode ? 'Edit Survey' : 'Create New Survey'}
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">
                        {isEditMode ? 'Modify survey details and settings' : 'Set up a new employee feedback survey'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-8">
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg flex items-center">
                            <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Survey Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="e.g. Q4 2023 Employee Satisfaction"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="3"
                                    placeholder="Describe the purpose of this survey..."
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Survey Type
                                </label>
                                <select
                                    name="surveyType"
                                    value={formData.surveyType}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    {surveyTypes.map(type => (
                                        <option key={type.id} value={type.id}>{type.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Expiration Date
                                </label>
                                <input
                                    type="date"
                                    name="expiresAt"
                                    value={formData.expiresAt}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Initial Status
                                </label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    required
                                >
                                    <option value="DRAFT">Draft</option>
                                    <option value="ACTIVE">Active</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-gray-200 pt-8">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800">Questions</h3>
                                <p className="text-gray-500 text-sm">Add questions for employees to answer descriptively.</p>
                            </div>
                            <button
                                type="button"
                                onClick={addQuestion}
                                className="px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors flex items-center font-medium"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Add Question
                            </button>
                        </div>

                        <div className="space-y-4">
                            {formData.questions.length === 0 ? (
                                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                                    <p className="text-gray-500">No questions added yet.</p>
                                    <button
                                        type="button"
                                        onClick={addQuestion}
                                        className="mt-2 text-blue-600 font-medium hover:text-blue-700"
                                    >
                                        Add your first question
                                    </button>
                                </div>
                            ) : (
                                formData.questions.map((question, index) => (
                                    <div key={question.id} className="bg-gray-50 p-4 rounded-2xl border border-gray-200 relative group">
                                        <div className="flex items-start gap-4">
                                            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                                                {index + 1}
                                            </div>
                                            <div className="flex-grow">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Question Text
                                                </label>
                                                <textarea
                                                    value={question.text}
                                                    onChange={(e) => handleQuestionChange(question.id, e.target.value)}
                                                    placeholder="Enter your question here..."
                                                    rows="2"
                                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                    required
                                                ></textarea>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeQuestion(question.id)}
                                                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                                title="Remove Question"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={() => navigate('/surveys')}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center disabled:opacity-50 transition-colors shadow-sm"
                        >
                            <Save className="h-4 w-4 mr-2" />
                            {saving ? 'Saving...' : (isEditMode ? 'Update Survey' : 'Create Survey')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SurveyForm;
