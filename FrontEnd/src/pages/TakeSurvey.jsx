import { AlertCircle, CheckCircle, ChevronLeft, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { surveysAPI } from '../api/surveys';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

const TakeSurvey = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [survey, setSurvey] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        fetchSurvey();
    }, [id]);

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

            // Initialize answers
            const initialAnswers = {};
            parsedQuestions.forEach(q => {
                initialAnswers[q.id] = '';
            });
            setAnswers(initialAnswers);

        } catch (err) {
            console.error('Error fetching survey:', err);
            setError('Failed to load survey data.');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerChange = (questionId, value) => {
        setAnswers(prev => ({
            ...prev,
            [questionId]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setError(null);

            const payload = {
                surveyId: id,
                responses: JSON.stringify(answers),
                status: 'COMPLETED',
                employeeId: user?.employeeId || user?.id,
                employeeName: user?.name || user?.username,
                department: user?.department,
                jobTitle: user?.jobTitle,
                anonymous: survey.anonymous || false
            };

            await surveysAPI.submitResponse(id, payload);
            setSubmitted(true);
        } catch (err) {
            console.error('Error submitting survey:', err);
            setError(err.response?.data?.message || 'Failed to submit survey. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    if (submitted) {
        return (
            <div className="max-w-2xl mx-auto py-12 px-4">
                <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="h-8 w-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Thank You!</h2>
                    <p className="text-gray-600 mb-8">
                        Your response has been successfully recorded. We appreciate your feedback.
                    </p>
                    <button
                        onClick={() => navigate('/surveys')}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Return to Surveys
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto py-6 px-4">
            <button
                onClick={() => navigate('/surveys')}
                className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
                <ChevronLeft className="h-5 w-5 mr-1" />
                Back to Surveys
            </button>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                <div className="p-8 border-b border-gray-100 bg-gray-50/50">
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium mb-3">
                        {survey?.surveyType || 'Assessment'}
                    </span>
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">
                        {survey?.title}
                    </h1>
                    <p className="text-gray-600">
                        {survey?.description}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-8">
                    {error && (
                        <div className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-lg flex items-center">
                            <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-8">
                        {questions.length === 0 ? (
                            <div className="text-center py-8 text-gray-500 italic">
                                This survey has no questions configuration.
                            </div>
                        ) : (
                            questions.map((question, index) => (
                                <div key={question.id} className="space-y-3">
                                    <label className="block text-base font-medium text-gray-800">
                                        <span className="text-gray-400 mr-2">{index + 1}.</span>
                                        {question.text}
                                    </label>
                                    <textarea
                                        value={answers[question.id] || ''}
                                        onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                                        rows="4"
                                        placeholder="Type your answer here..."
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                                        required
                                    ></textarea>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="pt-6 border-t border-gray-200 flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting || questions.length === 0}
                            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center disabled:opacity-50 transition-colors shadow-sm font-medium"
                        >
                            <Send className="h-4 w-4 mr-2" />
                            {submitting ? 'Submitting...' : 'Submit Response'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TakeSurvey;
