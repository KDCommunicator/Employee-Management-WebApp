import { BookOpen, Calendar, CheckCircle, Clock, Play, Plus, Search, TrendingUp, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { trainingAPI } from '../../api/training';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const MyTraining = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [trainings, setTrainings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchMyTrainings = useCallback(async () => {
        if (!user || (!user.employeeId && !user.id)) return;

        try {
            setLoading(true);
            // Use employeeId if available (business ID), otherwise fall back to internal ID
            const learnerId = user.employeeId || user.id;
            const data = await trainingAPI.getEmployeeTrainings(learnerId);
            // The backend returns List<Training> which is what we need
            setTrainings(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching my trainings:', err);
            setError('Failed to load your training programs.');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchMyTrainings();
    }, [fetchMyTrainings]);

    const stats = [
        { label: 'Total Courses', value: trainings.length, icon: BookOpen, color: 'blue' },
        { label: 'In Progress', value: trainings.filter(t => t.status === 'ONGOING' || t.status === 'IN_PROGRESS').length, icon: Clock, color: 'yellow' },
        { label: 'Completed', value: trainings.filter(t => t.status === 'COMPLETED').length, icon: CheckCircle, color: 'green' },
        { label: 'Upcoming', value: trainings.filter(t => t.status === 'UPCOMING').length, icon: Calendar, color: 'purple' },
    ];

    const getStatusBadge = (status) => {
        const config = {
            'UPCOMING': { color: 'bg-gray-100 text-gray-800', label: 'Upcoming' },
            'ONGOING': { color: 'bg-blue-100 text-blue-800', label: 'In Progress' },
            'IN_PROGRESS': { color: 'bg-blue-100 text-blue-800', label: 'In Progress' },
            'COMPLETED': { color: 'bg-green-100 text-green-800', label: 'Completed' },
        };
        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[status]?.label || status}
            </span>
        );
    };

    const filteredTrainings = trainings.filter(training => {
        const title = training.title || '';
        const description = training.description || '';

        const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            description.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = selectedStatus === 'all' ||
            (selectedStatus === 'in-progress' && (training.status === 'ONGOING' || training.status === 'IN_PROGRESS')) ||
            (selectedStatus === 'completed' && training.status === 'COMPLETED') ||
            (selectedStatus === 'enrolled' && training.status === 'UPCOMING');
        return matchesSearch && matchesStatus;
    });

    if (loading) return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
    if (error) return <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>;

    return (
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">My Training</h1>
                <p className="text-gray-600">Track your learning progress and enrolled courses</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                                    <Icon className={`h-6 w-6 text-${stat.color}-600`} />
                                </div>
                                <TrendingUp className="h-5 w-5 text-green-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                                <p className="text-sm text-gray-600">{stat.label}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Search className="h-4 w-4 inline mr-1" />
                            Search Training
                        </label>
                        <input
                            type="text"
                            placeholder="Search by title or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="enrolled">Enrolled</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => navigate('/training')}
                            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Browse Courses
                        </button>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="mb-4">
                <p className="text-gray-600">
                    Showing <span className="font-semibold">{filteredTrainings.length}</span> of{' '}
                    <span className="font-semibold">{trainings.length}</span> training programs
                </p>
            </div>

            {/* Training Programs List */}
            <div className="space-y-4">
                {filteredTrainings.map((training) => (
                    <div key={training.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                        <div className="p-6">
                            <div className="flex flex-col md:flex-row md:items-start justify-between">
                                <div className="flex-1 mb-4 md:mb-0">
                                    <div className="flex items-center space-x-3 mb-2">
                                        <h3 className="text-lg font-semibold text-gray-800">{training.title}</h3>
                                        {getStatusBadge(training.status)}
                                    </div>

                                    <p className="text-gray-600 mb-4">{training.description}</p>

                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {(training.skills || []).map((skill, index) => (
                                            <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                        <span className="flex items-center">
                                            <Clock className="h-4 w-4 mr-1" />
                                            {training.durationHours || 0} Hours • {training.trainingType}
                                        </span>
                                        <span className="flex items-center">
                                            <Users className="h-4 w-4 mr-1" />
                                            {training.currentParticipants || 0}/{training.maxParticipants || 0} participants
                                        </span>
                                        <span className="flex items-center">
                                            <BookOpen className="h-4 w-4 mr-1" />
                                            {training.trainerName || 'No Instructor'}
                                        </span>
                                        {training.startDate && (
                                            <span className="flex items-center">
                                                <Calendar className="h-4 w-4 mr-1" />
                                                Start: {new Date(training.startDate).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className="md:w-64">
                                    {/* Progress Bar (Estimated) */}
                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                                            <span>Enrollment Fill</span>
                                            <span>{training.maxParticipants ? Math.round((training.currentParticipants || 0) / training.maxParticipants * 100) : 0}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div
                                                className="bg-blue-600 h-2 rounded-full"
                                                style={{ width: `${training.maxParticipants ? (training.currentParticipants / training.maxParticipants * 100) : 0}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    <div className="text-sm text-gray-500 mb-4">
                                        <div className="flex justify-between mb-1">
                                            <span>End Date:</span>
                                            <span className="font-medium">{training.endDate ? new Date(training.endDate).toLocaleDateString() : 'TBD'}</span>
                                        </div>
                                    </div>

                                    <div className="flex space-x-2">
                                        {(training.status === 'ONGOING' || training.status === 'IN_PROGRESS') && (
                                            <button
                                                onClick={() => navigate(`/training/${training.id}`)}
                                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center font-bold"
                                            >
                                                <Play className="h-4 w-4 mr-2" />
                                                Continue
                                            </button>
                                        )}
                                        {training.status === 'UPCOMING' && (
                                            <button
                                                onClick={() => navigate(`/training/${training.id}`)}
                                                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-bold"
                                            >
                                                Details
                                            </button>
                                        )}
                                        {training.status === 'COMPLETED' && (
                                            <button
                                                onClick={() => navigate(`/training/${training.id}`)}
                                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-bold"
                                            >
                                                Details
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredTrainings.length === 0 && (
                <div className="text-center py-12">
                    <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No training programs found</h3>
                    <p className="text-gray-500">Try adjusting your search filters or enroll in new courses.</p>
                </div>
            )}
        </div>
    );
};

export default MyTraining;