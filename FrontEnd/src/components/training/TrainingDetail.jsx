import { CheckCircle, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { trainingAPI } from '../../api/training';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const TrainingDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [training, setTraining] = useState(null);
    const [loading, setLoading] = useState(true);
    const [regLoading, setRegLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('overview');

    const fetchTraining = async () => {
        try {
            setLoading(true);
            const [trainingData, participantsData] = await Promise.all([
                trainingAPI.getById(id),
                trainingAPI.getParticipants(id)
            ]);
            setTraining({
                ...trainingData,
                participants: participantsData
            });
        } catch (error) {
            console.error('Error fetching training details:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTraining();
    }, [id]);

    const handleJoin = async () => {
        if (!user?.employeeId) {
            alert('Cannot enroll: Employee ID not found.');
            return;
        }

        try {
            setRegLoading(true);
            await trainingAPI.registerParticipant(id, user.employeeId);
            alert('Sucessfully enrolled in the training program!');
            fetchTraining();
        } catch (error) {
            console.error('Error enrolling in training:', error);
            const message = error.response?.data?.message || error.message || 'Failed to enroll. Please try again.';
            alert(message);
        } finally {
            setRegLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!window.confirm('Are you sure you want to cancel this training program? This will notify all participants.')) return;

        try {
            setLoading(true);
            await trainingAPI.cancel(id);
            alert('Training program cancelled successfully');
            fetchTraining();
        } catch (error) {
            console.error('Error cancelling training:', error);
            alert('Failed to cancel training program. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const isEnrolled = training?.participants?.some(p => p.employeeId === user?.employeeId);

    if (loading) return <LoadingSpinner />;
    if (!training) return (
        <div className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-500 mb-4 text-lg font-medium">Training program not found</p>
            <button onClick={() => navigate('/training')} className="text-blue-600 hover:text-blue-800 font-bold flex items-center">
                <span className="mr-2">←</span> Back to Trainings
            </button>
        </div>
    );

    const getStatusStyle = (status) => {
        const styles = {
            'UPCOMING': 'bg-blue-100 text-blue-800 border-blue-200',
            'ONGOING': 'bg-green-100 text-green-800 border-green-200',
            'COMPLETED': 'bg-gray-100 text-gray-800 border-gray-200',
            'CANCELLED': 'bg-red-100 text-red-800 border-red-200'
        };
        return styles[status] || 'bg-gray-100 text-gray-800 border-gray-200';
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-8">
            {/* Breadcrumbs & Actions */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div className="flex items-center space-x-2 text-sm text-gray-500 font-bold uppercase tracking-wider">
                    <button onClick={() => navigate('/training')} className="hover:text-blue-600 transition-colors">TR-LIST</button>
                    <span>/</span>
                    <span className="text-gray-900">{training.title}</span>
                </div>
                <div className="flex space-x-3">
                    {isAdmin ? (
                        <div className="flex space-x-3">
                            {training.status !== 'CANCELLED' && training.status !== 'COMPLETED' && (
                                <button
                                    onClick={handleCancel}
                                    className="px-5 py-2.5 bg-red-50 border border-red-200 rounded-2xl shadow-sm text-sm font-bold text-red-600 hover:bg-red-100 transition-all duration-200 flex items-center"
                                >
                                    Cancel Program
                                </button>
                            )}
                            <button
                                onClick={() => navigate(`/training/${id}/edit`)}
                                className="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl shadow-sm text-sm font-bold text-gray-700 hover:bg-slate-50 hover:border-blue-400 transition-all duration-200 flex items-center ring-1 ring-slate-900/5"
                            >
                                Edit Program
                            </button>
                        </div>
                    ) : (
                        <>
                            {isEnrolled ? (
                                <div className="px-5 py-2.5 bg-green-50 text-green-700 rounded-2xl border border-green-200 flex items-center text-sm font-black uppercase tracking-widest">
                                    <CheckCircle className="h-5 w-5 mr-2" />
                                    Enrolled
                                </div>
                            ) : (
                                training.status === 'UPCOMING' && training.currentParticipants < training.maxParticipants && (
                                    <button
                                        onClick={handleJoin}
                                        disabled={regLoading}
                                        className="px-5 py-2.5 bg-blue-600 text-white rounded-2xl shadow-md shadow-blue-200 text-sm font-black uppercase tracking-widest hover:bg-blue-700 transition-all duration-200 flex items-center disabled:opacity-50"
                                    >
                                        <UserPlus className="h-5 w-5 mr-2" />
                                        {regLoading ? 'Enrolling...' : 'Join Program'}
                                    </button>
                                )
                            )}
                        </>
                    )}
                    <button
                        onClick={() => navigate('/training')}
                        className="px-5 py-2.5 bg-white border border-gray-200 rounded-2xl shadow-sm text-sm font-bold text-gray-700 hover:bg-slate-50 transition-all duration-200"
                    >
                        Back to List
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content (Left) */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Header Card */}
                    <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 ring-1 ring-slate-900/5 overflow-hidden">
                        <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
                        <div className="p-10">
                            <div className="flex flex-wrap items-center gap-3 mb-6">
                                <span className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest border ${getStatusStyle(training.status)}`}>
                                    {training.status}
                                </span>
                                <span className="px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-widest bg-purple-100 text-purple-800 border border-purple-200">
                                    {training.trainingType}
                                </span>
                            </div>
                            <h1 className="text-4xl font-black text-gray-900 mb-6 leading-tight">
                                {training.title}
                            </h1>
                            <p className="text-lg text-gray-600 leading-relaxed font-medium">
                                {training.description}
                            </p>
                        </div>

                        {/* Tabs */}
                        <div className="px-10 border-t border-gray-100 flex space-x-10">
                            {['overview', 'participants', 'feedback'].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`py-6 text-sm font-black uppercase tracking-widest border-b-4 transition-all duration-300 ${activeTab === tab
                                        ? 'border-blue-600 text-blue-700 mt-[4px]'
                                        : 'border-transparent text-gray-400 hover:text-gray-600'
                                        }`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Tab Panels */}
                    <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 ring-1 ring-slate-900/5 p-10">
                        {activeTab === 'overview' && (
                            <div className="space-y-12">
                                <section>
                                    <h3 className="text-lg font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center">
                                        <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                                        Learning Objectives
                                    </h3>
                                    <p className="text-gray-600 whitespace-pre-wrap font-medium leading-relaxed bg-slate-50 p-6 rounded-2xl border border-slate-100 italic">
                                        "{training.objectives || 'No objectives listed for this program.'}"
                                    </p>
                                </section>

                                <section>
                                    <h3 className="text-lg font-black text-gray-900 uppercase tracking-widest mb-6 flex items-center">
                                        <span className="w-2 h-2 bg-blue-600 rounded-full mr-3"></span>
                                        Prerequisites
                                    </h3>
                                    <p className="text-gray-600 whitespace-pre-wrap font-medium leading-relaxed">
                                        {training.prerequisites || 'None specified.'}
                                    </p>
                                </section>
                            </div>
                        )}

                        {activeTab === 'participants' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-lg font-black text-gray-900 uppercase tracking-widest">Enrolled Staff</h3>
                                    <span className="font-bold text-blue-600 bg-blue-50 px-4 py-1 rounded-full text-sm">
                                        {training.participants?.length || 0} / {training.maxParticipants}
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {training.participants?.map((p, idx) => (
                                        <div key={idx} className="flex items-center p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-300 group">
                                            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-blue-200 mr-4 transform group-hover:scale-110 transition-transform">
                                                {p.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-black text-gray-900 leading-tight">{p.employeeName || p.name}</p>
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-tighter mt-1">{p.department}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {(!training.participants || training.participants.length === 0) && (
                                        <p className="col-span-2 text-center py-10 text-gray-400 font-bold italic">No participants registered yet.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {activeTab === 'feedback' && (
                            <div className="text-center py-12">
                                <div className="text-5xl mb-6">⭐</div>
                                <h3 className="text-xl font-black text-gray-900 mb-2">Feedback & Ratings</h3>
                                <p className="text-gray-500 font-bold mb-8">Overall program rating based on participant reviews</p>
                                <div className="flex justify-center items-center space-x-4 mb-8">
                                    <span className="text-6xl font-black text-gray-900">{training.feedbackRating?.toFixed(1) || '0.0'}</span>
                                    <div className="text-left">
                                        <div className="text-yellow-400 flex">
                                            {[...Array(5)].map((_, i) => (
                                                <svg key={i} className={`h-6 w-6 ${i < (training.feedbackRating || 0) ? 'fill-current' : 'text-gray-200'}`} fill="currentColor" viewBox="0 0 24 24">
                                                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                                                </svg>
                                            ))}
                                        </div>
                                        <p className="text-xs font-black text-gray-400 uppercase mt-1 tracking-widest">Weighted Average</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar (Right) */}
                <div className="space-y-8">
                    {/* Key Info Card */}
                    <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 ring-1 ring-slate-900/5 p-8">
                        <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] mb-8">Program Info</h3>
                        <div className="space-y-8">
                            <div className="flex items-start">
                                <span className="text-2xl mr-4 bg-slate-50 p-3 rounded-2xl border border-slate-100 shadow-sm">🗓️</span>
                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-tighter mb-1">Schedule</p>
                                    <p className="font-bold text-gray-900">
                                        {training.startDate ? new Date(training.startDate).toLocaleDateString() : 'TBD'} - {training.endDate ? new Date(training.endDate).toLocaleDateString() : 'TBD'}
                                    </p>
                                    <p className="text-sm font-medium text-blue-600">{training.durationHours} Total Hours</p>
                                </div>
                            </div>
                            <div className="flex items-start">
                                <span className="text-2xl mr-4 bg-slate-50 p-3 rounded-2xl border border-slate-100 shadow-sm">📍</span>
                                <div>
                                    <p className="text-xs font-black text-gray-400 uppercase tracking-tighter mb-1">Venue</p>
                                    <p className="font-bold text-gray-900">{training.location}</p>
                                    <p className="text-sm font-medium text-gray-500">Provided by {training.provider}</p>
                                </div>
                            </div>
                            {isAdmin && (
                                <div className="flex items-start">
                                    <span className="text-2xl mr-4 bg-slate-50 p-3 rounded-2xl border border-slate-100 shadow-sm">💰</span>
                                    <div>
                                        <p className="text-xs font-black text-gray-400 uppercase tracking-tighter mb-1">Financials</p>
                                        <p className="text-2xl font-black text-gray-900">${training.cost?.toLocaleString() || 0}</p>
                                        <p className="text-xs font-bold text-green-600 bg-green-50 inline-block px-2 py-0.5 rounded-full mt-1 uppercase">Approved Budget</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Instructor Info */}
                    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl shadow-2xl p-8 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
                        <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.2em] mb-8">Instructor</h3>
                        <div className="relative z-10">
                            <p className="text-2xl font-black mb-1">{training.trainerName || 'TBA'}</p>
                            <p className="text-sm font-bold text-blue-300 mb-6">{training.trainerEmail || 'Contact info coming soon'}</p>
                            <div className="h-0.5 bg-white/10 w-full mb-6"></div>
                            <p className="text-xs text-white/60 leading-relaxed font-bold italic italic">
                                "{training.trainerName || 'This instructor'} is a certified expert in {training.trainingType?.toLowerCase() || 'this field'} methodologies."
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrainingDetail;