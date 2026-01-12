import {
    Calendar,
    ChevronLeft,
    Download,
    Edit,
    Mail,
    Printer,
    Star,
    Target,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { performanceAPI } from '../../api/performance';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const PerformanceDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [review, setReview] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [reviewer, setReviewer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchReview();
    }, [id]);

    const fetchReview = async () => {
        try {
            setLoading(true);
            const data = await performanceAPI.getById(id);

            // Security check: only admins can see anyone's review, others only their own
            if (!isAdmin && data.employeeId !== user?.employeeId) {
                console.error('Unauthorized access to performance review');
                navigate('/performance');
                return;
            }

            setReview(data);

            // Fetch employee and reviewer details
            const [employeesData] = await Promise.all([
                employeesAPI.getAll()
            ]);

            const emp = employeesData.find(e => e.employeeId === data.employeeId);
            const rev = employeesData.find(e => e.employeeId === data.reviewerId);

            setEmployee(emp);
            setReviewer(rev);
        } catch (error) {
            console.error('Error fetching review:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
            'IN_PROGRESS': { color: 'bg-blue-100 text-blue-800', icon: '▶️' },
            'COMPLETED': { color: 'bg-green-100 text-green-800', icon: '✅' },
            'APPROVED': { color: 'bg-purple-100 text-purple-800', icon: '🏆' },
        };

        const configItem = config[status] || { color: 'bg-gray-100 text-gray-800', icon: '❓' };

        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${configItem.color}`}>
                <span className="mr-2">{configItem.icon}</span>
                {status.replace('_', ' ')}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getRatingStars = (rating) => {
        const stars = [];
        const normalizedRating = rating || 0;
        const fullStars = Math.floor(normalizedRating);
        const hasHalfStar = (normalizedRating % 1) >= 0.5;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />);
            } else {
                stars.push(<Star key={i} className="h-5 w-5 text-gray-300" />);
            }
        }

        return (
            <div className="flex items-center">
                <div className="flex">{stars}</div>
                <span className="ml-2 text-lg font-bold">{normalizedRating.toFixed(1)}/5.0</span>
            </div>
        );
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

    const handleSendToEmployee = () => {
        alert('Review will be sent to the employee.');
    };

    const handlePrintReport = () => {
        window.print();
    };

    const handleExportPDF = () => {
        alert('Exporting PDF report...');
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (!review) {
        return (
            <div className="text-center py-12">
                <Target className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-gray-700 mb-2">Review not found</h3>
                <p className="text-gray-500 mb-6">The requested performance review does not exist.</p>
                <button
                    onClick={() => navigate('/performance')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center mx-auto"
                >
                    <ChevronLeft className="h-5 w-5 mr-2" />
                    Back to Performance
                </button>
            </div>
        );
    }

    const renderTabContent = () => {
        switch (activeTab) {
            case 'overview':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
                        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <Calendar className="h-5 w-5 mr-3 text-blue-500" />
                                Review Schedule
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-sm text-gray-500">Review ID</span>
                                    <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded">{review.reviewId || 'PR-' + id}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-sm text-gray-500">Period</span>
                                    <span className="font-medium text-gray-900">{review.reviewPeriod}</span>
                                </div>
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-sm text-gray-500">Review Date</span>
                                    <span className="font-medium text-gray-900">{formatDate(review.reviewDate)}</span>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-gray-500">Next Review</span>
                                    <span className="font-medium text-blue-600">{formatDate(review.nextReviewDate)}</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                                <Users className="h-5 w-5 mr-3 text-purple-500" />
                                Participants & Status
                            </h3>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                    <span className="text-sm text-gray-500">Status</span>
                                    {getStatusBadge(review.reviewStatus)}
                                </div>
                                <div className="py-2 border-b border-gray-50">
                                    <span className="text-sm text-gray-500 block mb-2">Reviewer</span>
                                    <div className="flex items-center">
                                        <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold mr-3">
                                            {reviewer ? reviewer.firstName[0] : (review.reviewerName ? review.reviewerName[0] : 'R')}
                                        </div>
                                        <div>
                                            <div className="font-medium text-gray-900">{reviewer ? `${reviewer.firstName} ${reviewer.lastName}` : (review.reviewerName || 'Unassigned')}</div>
                                            <div className="text-xs text-gray-500">{reviewer?.jobTitle || 'Evaluation Manager'}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center py-2">
                                    <span className="text-sm text-gray-500">Last Updated</span>
                                    <span className="text-sm text-gray-600">{new Date(review.updatedAt || review.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'ratings':
                return (
                    <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100 animate-in fade-in duration-300">
                        <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Performance Breakdown</h3>
                                <p className="text-gray-500">Detailed assessment across core competencies</p>
                            </div>
                            <div className="text-right">
                                <div className="text-sm text-gray-500 uppercase tracking-wider mb-1">Overall Score</div>
                                <div className="flex items-center">
                                    <div className="text-4xl font-black text-blue-600 mr-3">
                                        {review.overallRating?.toFixed(1) || '0.0'}
                                    </div>
                                    <div className="flex flex-col text-xs font-bold text-gray-400">
                                        <span>OUT OF</span>
                                        <span>5.0</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10">
                            {ratingCategories.map((cat) => {
                                const val = review[cat.field] || 0;
                                const colorClass = val >= 4 ? 'text-green-600' : val >= 3 ? 'text-blue-600' : 'text-orange-600';

                                return (
                                    <div key={cat.field} className="group">
                                        <div className="flex justify-between items-center mb-3">
                                            <label className="font-semibold text-gray-700 group-hover:text-blue-600 transition-colors uppercase text-xs tracking-wider">
                                                {cat.label}
                                            </label>
                                            <span className={`text-sm font-black ${colorClass}`}>
                                                {val.toFixed(1)}
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2 mb-2">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-500 ${val >= 4 ? 'bg-green-500' : val >= 3 ? 'bg-blue-500' : 'bg-orange-500'}`}
                                                style={{ width: `${(val / 5) * 100}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex mt-2">
                                            {getRatingStars(val)}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            case 'feedback':
                return (
                    <div className="space-y-6 animate-in slide-in-from-bottom duration-300">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white rounded-2xl shadow-sm p-6 border border-green-100 border-l-4 border-l-green-500">
                                <h3 className="text-lg font-bold text-green-800 mb-4 flex items-center">
                                    <div className="h-8 w-8 rounded-lg bg-green-100 flex items-center justify-center mr-3">
                                        <Star className="h-5 w-5 text-green-600" />
                                    </div>
                                    Key Strengths
                                </h3>
                                <div className="text-gray-700 leading-relaxed whitespace-pre-wrap min-h-[100px]">
                                    {review.strengths || (
                                        <span className="text-gray-400 italic">No specific strengths documented in this review.</span>
                                    )}
                                </div>
                            </div>
                            <div className="bg-white rounded-2xl shadow-sm p-6 border border-orange-100 border-l-4 border-l-orange-500">
                                <h3 className="text-lg font-bold text-orange-800 mb-4 flex items-center">
                                    <div className="h-8 w-8 rounded-lg bg-orange-100 flex items-center justify-center mr-3">
                                        <Target className="h-5 w-5 text-orange-600" />
                                    </div>
                                    Growth Opportunities
                                </h3>
                                <div className="text-gray-700 leading-relaxed whitespace-pre-wrap min-h-[100px]">
                                    {review.areasForImprovement || (
                                        <span className="text-gray-400 italic">No improvement areas documented in this review.</span>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Manager Review & Summary</h3>
                            <div className="bg-gray-50 p-6 rounded-2xl text-gray-700 italic border border-gray-100 relative">
                                <span className="absolute top-2 left-2 text-4xl text-gray-200 select-none">"</span>
                                <p className="relative z-10 leading-relaxed whitespace-pre-wrap">
                                    {review.comments || 'No summary comments provided.'}
                                </p>
                                <span className="absolute bottom-2 right-4 text-4xl text-gray-200 select-none">"</span>
                            </div>
                        </div>
                        {review.employeeComments && (
                            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Employee Response</h3>
                                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap bg-blue-50 p-6 rounded-2xl border border-blue-100">
                                    {review.employeeComments}
                                </p>
                            </div>
                        )}
                    </div>
                );
            case 'development':
                return (
                    <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100 animate-in fade-in duration-300">
                        <div className="flex items-center mb-8">
                            <div className="h-12 w-12 rounded-2xl bg-blue-100 flex items-center justify-center mr-4">
                                <Target className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Career Development Plan</h3>
                                <p className="text-gray-500">Goals and objectives for the next period</p>
                            </div>
                        </div>
                        <div className="prose max-w-none">
                            {review.goals ? (
                                <div className="bg-blue-50/50 p-8 rounded-2xl border border-blue-100/50">
                                    <div className="whitespace-pre-wrap text-lg text-gray-700 leading-relaxed">
                                        {review.goals}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-12 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                    <Target className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 italic font-medium">No specific goals or development plans recorded for this period.</p>
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 'history':
                return (
                    <div className="bg-white rounded-2xl shadow-sm p-12 text-center border border-gray-100 animate-in scale-in-95 duration-300">
                        <div className="max-w-md mx-auto">
                            <div className="h-20 w-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Calendar className="h-10 w-10 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-800 mb-2">Historical Records</h3>
                            <p className="text-gray-500 leading-relaxed">
                                Performance history tracking is being synchronized. Past reviews and evaluation trends will appear here shortly.
                            </p>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center mb-4">
                    <button
                        onClick={() => navigate('/performance')}
                        className="mr-4 p-2 rounded-lg hover:bg-gray-100"
                    >
                        <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Performance Review</h1>
                        <p className="text-gray-600">Detailed evaluation and feedback</p>
                    </div>
                    <div className="ml-auto flex space-x-3">
                        {isAdmin && (
                            <>
                                <button
                                    onClick={handleSendToEmployee}
                                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center"
                                >
                                    <Mail className="h-4 w-4 mr-2" />
                                    Send to Employee
                                </button>
                                <button
                                    onClick={handleExportPDF}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 flex items-center"
                                >
                                    <Download className="h-4 w-4 mr-2" />
                                    Export PDF
                                </button>
                                <button
                                    onClick={handlePrintReport}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                                >
                                    <Printer className="h-4 w-4 mr-2" />
                                    Print
                                </button>
                                <Link
                                    to={`/performance/${id}/edit`}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                                >
                                    <Edit className="h-4 w-4 mr-2" />
                                    Edit
                                </Link>
                            </>
                        )}
                    </div>
                </div>

                {/* Quick Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-white rounded-2xl shadow-sm p-4">
                        <div className="flex items-center">
                            <div className="h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <Users className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Employee</div>
                                <div className="font-medium text-gray-800">
                                    {employee ? `${employee.firstName} ${employee.lastName}` : 'Unknown'}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-4">
                        <div className="flex items-center">
                            <div className="h-10 w-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                                <Calendar className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Review Period</div>
                                <div className="font-medium text-gray-800">{review.reviewPeriod}</div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-4">
                        <div className="flex items-center">
                            <div className="h-10 w-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                                <Star className="h-5 w-5 text-purple-600" />
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Overall Rating</div>
                                <div className="font-medium text-gray-800">{review.overallRating?.toFixed(1)}/5.0</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-200 mb-6">
                    <nav className="flex space-x-8">
                        {['overview', 'ratings', 'feedback', 'development', 'history'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-3 px-1 font-medium text-sm border-b-2 transition-colors duration-200 ${activeTab === tab
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Content based on active tab */}
            {renderTabContent()}

        </div>
    );
};

export default PerformanceDetail;