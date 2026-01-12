import { BookOpen, Calendar, Check, CheckCircle, Edit, Eye, Filter, Trash2, TrendingUp, UserPlus, Users, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { trainingAPI } from '../../api/training';
import { useAuth } from '../../contexts/AuthContext';

const TrainingList = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [trainings, setTrainings] = useState([]);
    const [enrolledIds, setEnrolledIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        type: 'all',
        status: 'all',
        search: ''
    });

    // Registration Modal State (Admin only)
    const [isRegModalOpen, setIsRegModalOpen] = useState(false);
    const [selectedTraining, setSelectedTraining] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [selectedEmployeeIds, setSelectedEmployeeIds] = useState([]);
    const [regLoading, setRegLoading] = useState(false);

    const fetchTrainings = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);

            const [trainingData, employeeData, myTrainings] = await Promise.all([
                trainingAPI.getAll(),
                isAdmin ? employeesAPI.getAll() : Promise.resolve([]),
                !isAdmin ? trainingAPI.getEmployeeTrainings(user?.employeeId) : Promise.resolve([])
            ]);

            setTrainings(Array.isArray(trainingData) ? trainingData : []);

            if (isAdmin) {
                setEmployees(Array.isArray(employeeData) ? employeeData.filter(emp => emp.status === 'ACTIVE') : []);
            } else {
                const enrolled = new Set((myTrainings || []).map(t => t.id));
                setEnrolledIds(enrolled);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.message || 'Failed to load training data.');
        } finally {
            setLoading(false);
        }
    }, [isAdmin, user?.employeeId]);

    useEffect(() => {
        fetchTrainings();
    }, [fetchTrainings]);

    const handleJoin = async (trainingId) => {
        if (!user?.employeeId) {
            alert('Cannot enroll: Employee ID not found.');
            return;
        }

        try {
            setRegLoading(true);
            await trainingAPI.registerParticipant(trainingId, user.employeeId);
            alert('Sucessfully enrolled in the training program!');
            fetchTrainings();
        } catch (error) {
            console.error('Error enrolling in training:', error);
            const message = error.response?.data?.message || error.message || 'Failed to enroll. Please try again.';
            alert(message);
        } finally {
            setRegLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this training program?')) return;

        try {
            await trainingAPI.delete(id);
            alert('Training program deleted successfully');
            fetchTrainings(); // Refresh list
        } catch (error) {
            console.error('Error deleting training:', error);
            alert('Failed to delete training program. Please try again.');
        }
    };
    const handleOpenRegistration = (training) => {
        setSelectedTraining(training);
        setSelectedEmployeeIds([]);
        setIsRegModalOpen(true);
    };

    const handleToggleEmployee = (id) => {
        setSelectedEmployeeIds(prev =>
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    const handleRegister = async () => {
        if (!selectedTraining || selectedEmployeeIds.length === 0) return;

        try {
            setRegLoading(true);
            // In a real implementation, we might want a bulk registration endpoint
            // For now, we'll register each one
            await Promise.all(
                selectedEmployeeIds.map(empId =>
                    trainingAPI.registerParticipant(selectedTraining.id, empId)
                )
            );

            alert(`Successfully registered ${selectedEmployeeIds.length} participant(s)!`);
            setIsRegModalOpen(false);
            fetchTrainings();
        } catch (error) {
            console.error('Error registering participants:', error);
            alert('Failed to register some participants. Please try again.');
        } finally {
            setRegLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                <div className="text-red-500 mb-4 text-4xl">⚠️</div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Trainings</h3>
                <p className="text-gray-500 mb-6">{error}</p>
                <button
                    onClick={fetchTrainings}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const getStatusBadge = (status) => {
        const config = {
            'UPCOMING': { color: 'bg-blue-100 text-blue-800', label: 'Upcoming' },
            'ONGOING': { color: 'bg-green-100 text-green-800', label: 'Ongoing' },
            'COMPLETED': { color: 'bg-gray-100 text-gray-800', label: 'Completed' },
            'CANCELLED': { color: 'bg-red-100 text-red-800', label: 'Cancelled' },
        };

        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[status]?.label || status}
            </span>
        );
    };

    const getTypeBadge = (type) => {
        const config = {
            'TECHNICAL': { color: 'bg-purple-100 text-purple-800', label: 'Technical' },
            'SOFT_SKILLS': { color: 'bg-pink-100 text-pink-800', label: 'Soft Skills' },
            'LEADERSHIP': { color: 'bg-indigo-100 text-indigo-800', label: 'Leadership' },
            'COMPLIANCE': { color: 'bg-yellow-100 text-yellow-800', label: 'Compliance' },
            'ONBOARDING': { color: 'bg-teal-100 text-teal-800', label: 'Onboarding' },
        };

        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config[type]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[type]?.label || type}
            </span>
        );
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const filteredTrainings = trainings.filter(training => {
        if (filters.type !== 'all' && training.trainingType !== filters.type) return false;
        if (filters.status !== 'all' && training.status !== filters.status) return false;
        if (filters.search) {
            const title = training.title || '';
            if (!title.toLowerCase().includes(filters.search.toLowerCase())) return false;
        }
        return true;
    });



    return (
        <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {isAdmin ? 'Training Programs' : 'Join Training'}
                    </h1>
                    <p className="text-gray-600">
                        {isAdmin ? 'Manage employee training and development programs' : 'Explore and join available training programs'}
                    </p>
                </div>
                {isAdmin && (
                    <div className="flex space-x-3 mt-4 md:mt-0">
                        <Link
                            to="/training/new"
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                        >
                            <BookOpen className="h-5 w-5 mr-2" />
                            New Training
                        </Link>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Training Type
                        </label>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Types</option>
                            <option value="TECHNICAL">Technical</option>
                            <option value="SOFT_SKILLS">Soft Skills</option>
                            <option value="LEADERSHIP">Leadership</option>
                            <option value="COMPLIANCE">Compliance</option>
                            <option value="ONBOARDING">Onboarding</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="UPCOMING">Upcoming</option>
                            <option value="ONGOING">Ongoing</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search
                        </label>
                        <input
                            type="text"
                            placeholder="Search trainings..."
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ type: 'all', status: 'all', search: '' })}
                            className="w-full px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats Summary - HIDDEN FOR EMPLOYEES */}
            {isAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <BookOpen className="h-5 w-5 text-blue-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Total Trainings</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">{trainings.length}</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <Calendar className="h-5 w-5 text-green-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Upcoming</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">
                            {trainings.filter(t => t.status === 'UPCOMING').length}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <Users className="h-5 w-5 text-purple-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Total Participants</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">
                            {trainings.reduce((sum, t) => sum + (t.currentParticipants || 0), 0)}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <TrendingUp className="h-5 w-5 text-orange-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Avg Rating</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">
                            {trainings.length > 0
                                ? (trainings.reduce((sum, t) => sum + (t.feedbackRating || 0), 0) / trainings.length).toFixed(1)
                                : '0.0'}
                        </p>
                    </div>
                </div>
            )}

            {/* Trainings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredTrainings.map((training) => (
                    <div key={training.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
                        {/* Training Header */}
                        <div className="p-6 border-b">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2 line-clamp-2">
                                        {training.title}
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {getTypeBadge(training.trainingType)}
                                        {getStatusBadge(training.status)}
                                    </div>
                                </div>
                                {isAdmin && (
                                    <div className="text-right">
                                        <div className="text-sm text-gray-500">Cost</div>
                                        <div className="text-lg font-bold text-gray-900">
                                            ${training.cost || '0'}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <p className="text-gray-600 text-sm line-clamp-2">
                                {training.description}
                            </p>
                        </div>

                        {/* Training Details */}
                        <div className="p-6">
                            <div className="space-y-4">
                                {/* Dates */}
                                <div className="flex items-center text-gray-600">
                                    <Calendar className="h-4 w-4 mr-3 flex-shrink-0" />
                                    <div className="text-sm">
                                        <div>{formatDate(training.startDate)} - {formatDate(training.endDate)}</div>
                                        <div className="text-gray-500">{training.durationHours || 0} hours</div>
                                    </div>
                                </div>

                                {/* Participants */}
                                <div className="flex items-center text-gray-600">
                                    <Users className="h-4 w-4 mr-3 flex-shrink-0" />
                                    <div className="text-sm">
                                        <div>{training.currentParticipants || 0} / {training.maxParticipants || 0} participants</div>
                                        <div className="text-gray-500">{training.provider || 'Internal'}</div>
                                    </div>
                                </div>

                                {/* Location */}
                                {training.location && (
                                    <div className="text-sm text-gray-600">
                                        📍 {training.location}
                                    </div>
                                )}

                                {/* Progress */}
                                {training.status === 'ONGOING' && training.currentParticipants && training.maxParticipants && (
                                    <div>
                                        <div className="flex justify-between text-xs text-gray-600 mb-1">
                                            <span>Registration Progress</span>
                                            <span>{Math.round((training.currentParticipants / training.maxParticipants) * 100)}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-green-600 h-2 rounded-full"
                                                style={{ width: `${(training.currentParticipants / training.maxParticipants) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                )}

                                {/* Rating */}
                                {training.feedbackRating && (
                                    <div className="flex items-center">
                                        <div className="flex text-yellow-400">
                                            {[...Array(5)].map((_, i) => (
                                                <svg
                                                    key={i}
                                                    className={`h-4 w-4 ${i < Math.floor(training.feedbackRating) ? 'fill-current' : ''}`}
                                                    fill={i < training.feedbackRating ? 'currentColor' : 'none'}
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                                </svg>
                                            ))}
                                        </div>
                                        <span className="ml-2 text-sm font-medium">
                                            {training.feedbackRating.toFixed(1)}/5
                                        </span>
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex justify-between mt-6 pt-4 border-t">
                                <div className="flex space-x-2">
                                    <Link
                                        to={`/training/${training.id}`}
                                        className="p-2 text-blue-600 hover:text-blue-800 flex items-center"
                                        title="View Details"
                                    >
                                        <Eye className="h-5 w-5 mr-1" />
                                        {!isAdmin && <span className="text-sm font-bold">Details</span>}
                                    </Link>
                                    {isAdmin && (
                                        <Link
                                            to={`/training/${training.id}/edit`}
                                            className="p-2 text-green-600 hover:text-green-800"
                                            title="Edit"
                                        >
                                            <Edit className="h-5 w-5" />
                                        </Link>
                                    )}
                                </div>

                                <div className="flex space-x-2">
                                    {isAdmin ? (
                                        <>
                                            {training.status === 'UPCOMING' && training.currentParticipants < training.maxParticipants && (
                                                <button
                                                    onClick={() => handleOpenRegistration(training)}
                                                    className="p-2 text-purple-600 hover:text-purple-800 transition-colors"
                                                    title="Register Participants"
                                                >
                                                    <UserPlus className="h-5 w-5" />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(training.id)}
                                                className="p-2 text-red-600 hover:text-red-800 transition-colors"
                                                title="Delete Training"
                                            >
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            {enrolledIds.has(training.id) ? (
                                                <div className="flex items-center text-green-600 px-3 py-1 bg-green-50 rounded-lg border border-green-100">
                                                    <CheckCircle className="h-5 w-5 mr-1.5" />
                                                    <span className="text-sm font-black uppercase tracking-wider">Enrolled</span>
                                                </div>
                                            ) : (
                                                training.status === 'UPCOMING' && training.currentParticipants < training.maxParticipants && (
                                                    <button
                                                        onClick={() => handleJoin(training.id)}
                                                        disabled={regLoading}
                                                        className="px-4 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-black uppercase tracking-wider text-sm shadow-md shadow-blue-100 flex items-center disabled:opacity-50"
                                                    >
                                                        {regLoading ? '...' : (
                                                            <>
                                                                <UserPlus className="h-4 w-4 mr-2" />
                                                                Join Program
                                                            </>
                                                        )}
                                                    </button>
                                                )
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Registration Modal */}
            {isRegModalOpen && (
                <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300">
                        {/* Modal Header */}
                        <div className="p-8 border-b bg-slate-50 relative">
                            <button
                                onClick={() => setIsRegModalOpen(false)}
                                className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
                            >
                                <X className="h-6 w-6" />
                            </button>
                            <h3 className="text-2xl font-black text-slate-900 leading-tight">Quick Register</h3>
                            <p className="text-slate-500 font-bold mt-1 uppercase tracking-widest text-xs">
                                {selectedTraining?.title}
                            </p>
                            <div className="flex items-center mt-4 text-xs font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full w-fit">
                                <Users className="h-3 w-3 mr-1.5" />
                                CAPACITY: {selectedTraining?.currentParticipants || 0} / {selectedTraining?.maxParticipants}
                            </div>
                        </div>

                        {/* Modal Content */}
                        <div className="p-8 overflow-y-auto flex-1 styled-scrollbar">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">Available Employees</h4>
                            <div className="space-y-3">
                                {employees
                                    .filter(emp => !selectedTraining?.participants?.some(p => p.employeeId === emp.employeeId))
                                    .map(emp => (
                                        <button
                                            key={emp.employeeId}
                                            onClick={() => handleToggleEmployee(emp.employeeId)}
                                            className={`w-full flex items-center p-4 rounded-2xl border-2 transition-all duration-200 group ${selectedEmployeeIds.includes(emp.employeeId)
                                                ? 'border-blue-600 bg-blue-50 shadow-lg shadow-blue-100'
                                                : 'border-slate-50 bg-slate-50 hover:border-slate-200 hover:bg-white'
                                                }`}
                                        >
                                            <div className={`h-10 w-10 rounded-2xl flex items-center justify-center font-black text-lg transition-all duration-300 mr-4 ${selectedEmployeeIds.includes(emp.employeeId)
                                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 rotate-3'
                                                : 'bg-white text-slate-400 group-hover:text-slate-600 border border-slate-100 shadow-sm'
                                                }`}>
                                                {selectedEmployeeIds.includes(emp.employeeId) ? <Check className="h-5 w-5" /> : emp.firstName.charAt(0)}
                                            </div>
                                            <div className="text-left flex-1">
                                                <p className={`font-black tracking-tight leading-tight ${selectedEmployeeIds.includes(emp.employeeId) ? 'text-blue-900' : 'text-slate-700'}`}>
                                                    {emp.firstName} {emp.lastName}
                                                </p>
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter mt-0.5">
                                                    {emp.department}
                                                </p>
                                            </div>
                                            {selectedEmployeeIds.includes(emp.employeeId) && (
                                                <div className="h-2 w-2 bg-blue-600 rounded-full animate-pulse"></div>
                                            )}
                                        </button>
                                    ))}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-8 border-t bg-slate-50">
                            <button
                                onClick={handleRegister}
                                disabled={regLoading || selectedEmployeeIds.length === 0}
                                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-black rounded-2xl shadow-xl shadow-blue-200 hover:shadow-blue-300 transform active:scale-[0.98] transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center uppercase tracking-widest text-sm"
                            >
                                {regLoading ? (
                                    <div className="flex items-center">
                                        <div className="w-5 h-5 border-4 border-white/30 border-t-white animate-spin rounded-full mr-3"></div>
                                        Processing...
                                    </div>
                                ) : (
                                    <>Register {selectedEmployeeIds.length} Participants</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainingList;