import { AlertCircle, Calendar, CheckCircle, ChevronLeft, Clock, Edit, Trash2, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { surveysAPI } from '../api/surveys';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../contexts/AuthContext';

const SurveyDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    const [survey, setSurvey] = useState(null);
    const [questions, setQuestions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Employee response state
    const [responses, setResponses] = useState({});
    const [existingResponse, setExistingResponse] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    // Admin view state
    const [allResponses, setAllResponses] = useState([]);
    const [loadingResponses, setLoadingResponses] = useState(false);

    useEffect(() => {
        fetchSurvey();
        if (isAdmin) {
            fetchResponses();
        } else if (user?.employeeId) {
            checkExistingResponse();
        }
    }, [id, user, isAdmin]);

    const fetchSurvey = async () => {
        try {
            setLoading(true);
            const data = await surveysAPI.getById(id);
            setSurvey(data);

            let parsedQuestions = [];
            try {
                parsedQuestions = data.questions ? JSON.parse(data.questions) : [];
            } catch (e) {
                console.error("Error parsing questions JSON", e);
                parsedQuestions = [];
            }
            setQuestions(parsedQuestions);

        } catch (err) {
            console.error('Error fetching survey:', err);
            setError('Failed to load survey data.');
        } finally {
            setLoading(false);
        }
    };

    const fetchResponses = async () => {
        try {
            setLoadingResponses(true);
            const data = await surveysAPI.getResponses(id);
            setAllResponses(data || []);
        } catch (err) {
            console.error('Error fetching survey responses:', err);
        } finally {
            setLoadingResponses(false);
        }
    };

    const checkExistingResponse = async () => {
        try {
            const response = await surveysAPI.getMyResponse(id, user.employeeId);
            if (response) {
                setExistingResponse(response);
                // Parse existing responses
                try {
                    const parsedResponses = JSON.parse(response.responses || '{}');
                    setResponses(parsedResponses);
                } catch (e) {
                    console.error('Error parsing existing responses:', e);
                }
            }
        } catch (err) {
            console.error('Error checking existing response:', err);
        }
    };

    const handleResponseChange = (questionIndex, value) => {
        setResponses(prev => ({
            ...prev,
            [questionIndex]: value
        }));
    };

    const handleSubmitResponse = async () => {
        try {
            setSubmitting(true);
            setError(null);

            const responseData = {
                surveyId: parseInt(id),
                employeeId: user.employeeId,
                employeeName: `${user.firstName} ${user.lastName}`,
                department: user.department,
                responses: JSON.stringify(responses),
                status: 'COMPLETED'
            };

            await surveysAPI.submitResponse(id, responseData);
            setSubmitSuccess(true);
            setExistingResponse(responseData);

            // Show success message
            setTimeout(() => {
                setSubmitSuccess(false);
            }, 3000);
        } catch (err) {
            console.error('Error submitting response:', err);
            setError('Failed to submit response. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        try {
            setDeleting(true);
            await surveysAPI.delete(id);
            navigate('/surveys');
        } catch (err) {
            console.error('Error deleting survey:', err);
            setError('Failed to delete survey. Please try again.');
            setDeleting(false);
            setShowDeleteConfirm(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'DRAFT': 'bg-gray-100 text-gray-800',
            'ACTIVE': 'bg-green-100 text-green-800',
            'CLOSED': 'bg-blue-100 text-blue-800',
            'ARCHIVED': 'bg-purple-100 text-purple-800',
        };
        return colors[status] || 'bg-gray-100 text-gray-800';
    };

    if (loading) return <LoadingSpinner />;

    if (!survey) return (
        <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900">Survey not found</h3>
            <button
                onClick={() => navigate('/surveys')}
                className="mt-4 text-blue-600 hover:text-blue-500"
            >
                Back to Surveys
            </button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto py-6 px-4">
            <button
                onClick={() => navigate('/surveys')}
                className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
                <ChevronLeft className="h-5 w-5 mr-1" />
                Back to Surveys
            </button>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg flex items-center">
                    <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
                    {error}
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 mb-6">
                <div className="p-8 border-b border-gray-100">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(survey.status)}`}>
                                    {survey.status}
                                </span>
                                <span className="inline-flex px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
                                    {survey.surveyType || 'General'}
                                </span>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                {survey.title}
                            </h1>
                            <p className="text-gray-600 text-lg">
                                {survey.description}
                            </p>
                        </div>
                        {isAdmin && (
                            <div className="flex gap-3">
                                <button
                                    onClick={() => navigate(`/surveys/edit/${id}`)}
                                    className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center shadow-sm transition-colors"
                                >
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                </button>
                                <button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="px-4 py-2 bg-red-50 border border-red-100 text-red-600 rounded-lg hover:bg-red-100 flex items-center transition-colors"
                                >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8 pt-8 border-t border-gray-100">
                        <div className="flex items-center text-gray-600">
                            <Calendar className="h-5 w-5 mr-3 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Created On</p>
                                <p className="font-medium">{new Date(survey.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Clock className="h-5 w-5 mr-3 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Expires On</p>
                                <p className="font-medium">
                                    {survey.expiresAt
                                        ? new Date(survey.expiresAt).toLocaleDateString()
                                        : 'No expiration'}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center text-gray-600">
                            <Users className="h-5 w-5 mr-3 text-gray-400" />
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-semibold">Target</p>
                                <p className="font-medium">{survey.targetDepartment || 'All Departments'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-8 bg-gray-50/50">
                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center">
                        <CheckCircle className="h-5 w-5 mr-2 text-blue-600" />
                        Survey Questions ({questions.length})
                    </h3>

                    <div className="space-y-4">
                        {questions.length === 0 ? (
                            <div className="text-center py-8 text-gray-500 italic">
                                No questions defined for this survey.
                            </div>
                        ) : (
                            questions.map((question, index) => (
                                <div key={question.id || index} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                                    <h4 className="font-medium text-gray-900 flex gap-3">
                                        <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                                            {index + 1}
                                        </span>
                                        {question.text}
                                    </h4>
                                    {question.description && (
                                        <p className="mt-2 text-gray-500 text-sm ml-9">{question.description}</p>
                                    )}

                                    {!isAdmin && (
                                        <div className="mt-4 ml-9">
                                            <textarea
                                                value={responses[index] || ''}
                                                onChange={(e) => handleResponseChange(index, e.target.value)}
                                                disabled={!!existingResponse || submitting}
                                                rows="3"
                                                placeholder={existingResponse ? "Your answer" : "Type your answer here..."}
                                                className={`w-full px-4 py-2 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${existingResponse
                                                    ? 'bg-gray-50 border-gray-200 text-gray-600'
                                                    : 'bg-white border-gray-300'
                                                    }`}
                                            />
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {!isAdmin && !existingResponse && questions.length > 0 && (
                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={handleSubmitResponse}
                                disabled={submitting || Object.keys(responses).length === 0}
                                className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed font-semibold flex items-center"
                            >
                                {submitting ? (
                                    <>
                                        <LoadingSpinner size="sm" className="mr-2" />
                                        Submitting...
                                    </>
                                ) : (
                                    <>
                                        Submit Response
                                    </>
                                )}
                            </button>
                        </div>
                    )}

                    {submitSuccess && (
                        <div className="mt-4 p-4 bg-green-50 border border-green-100 text-green-700 rounded-xl flex items-center animate-pulse">
                            <CheckCircle className="h-5 w-5 mr-3" />
                            Response submitted successfully!
                        </div>
                    )}
                </div>
            </div>

            {isAdmin && (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
                    <div className="p-8 border-b border-gray-100 bg-gray-50/50">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-900 flex items-center">
                                <Users className="h-6 w-6 mr-3 text-blue-600" />
                                Employee Responses ({allResponses.length})
                            </h3>
                        </div>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {loadingResponses ? (
                            <div className="p-12 text-center">
                                <LoadingSpinner />
                                <p className="mt-4 text-gray-500">Loading responses...</p>
                            </div>
                        ) : allResponses.length === 0 ? (
                            <div className="p-12 text-center text-gray-500 italic">
                                No responses submitted yet for this survey.
                            </div>
                        ) : (
                            allResponses.map((resp, idx) => {
                                let parsedAnswers = {};
                                try {
                                    parsedAnswers = JSON.parse(resp.responses || '{}');
                                } catch (e) {
                                    console.error('Error parsing response JSON', e);
                                }

                                return (
                                    <div key={resp.id || idx} className="p-8 hover:bg-gray-50/50 transition-colors">
                                        <div className="flex justify-between items-start mb-6">
                                            <div>
                                                <h4 className="text-lg font-bold text-gray-900">
                                                    {resp.anonymous ? 'Anonymous Employee' : resp.employeeName}
                                                </h4>
                                                <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                                    <span className="flex items-center">
                                                        <Users className="h-4 w-4 mr-1" />
                                                        {resp.department || 'N/A'}
                                                    </span>
                                                    <span className="flex items-center">
                                                        <Calendar className="h-4 w-4 mr-1" />
                                                        {new Date(resp.submittedAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            {questions.map((q, qIdx) => (
                                                <div key={q.id || qIdx} className="bg-white/50 p-4 rounded-xl border border-gray-100">
                                                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                                                        Question {qIdx + 1}: {q.text}
                                                    </p>
                                                    <p className="text-gray-700 leading-relaxed">
                                                        {parsedAnswers[qIdx] || <span className="text-gray-400 italic">No answer provided</span>}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                        <div className="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
                            <AlertCircle className="h-6 w-6 text-red-600" />
                        </div>
                        <h3 className="text-lg font-bold text-center text-gray-900 mb-2">
                            Delete Survey?
                        </h3>
                        <p className="text-center text-gray-500 mb-6">
                            Are you sure you want to delete <span className="font-semibold text-gray-700">"{survey.title}"</span>? This action cannot be undone and all associated responses will be lost.
                        </p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50"
                            >
                                {deleting ? 'Deleting...' : 'Delete Survey'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SurveyDetails;
