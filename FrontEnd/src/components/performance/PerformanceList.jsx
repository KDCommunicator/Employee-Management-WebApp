import { Edit, Eye, Filter, Star, Target, Trash2, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { performanceAPI } from '../../api/performance';
import DataTable from '../../components/shared/DataTable';
import { useAuth } from '../../contexts/AuthContext';

const PerformanceList = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [reviews, setReviews] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [metrics, setMetrics] = useState(null);
    const [filters, setFilters] = useState({
        employeeId: isAdmin ? 'all' : user?.employeeId,
        status: 'all',
        period: 'all',
        minRating: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);

            const promises = [
                isAdmin ? performanceAPI.getAll() : performanceAPI.getEmployeeReviews(user?.employeeId),
                employeesAPI.getAll()
            ];

            if (!isAdmin && user?.employeeId) {
                promises.push(performanceAPI.getMetrics(user.employeeId));
            }

            const [reviewsData, employeesData, metricsData] = await Promise.all(promises);

            setReviews(Array.isArray(reviewsData) ? reviewsData : []);
            setEmployees(Array.isArray(employeesData) ? employeesData : []);
            if (metricsData) setMetrics(metricsData);
        } catch (error) {
            console.error('Error fetching data:', error);
            setError(error.message || 'Failed to load performance data.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this performance review?')) {
            return;
        }

        try {
            await performanceAPI.delete(id);
            setReviews(prev => prev.filter(review => review.id !== id));
        } catch (err) {
            console.error('Error deleting review:', err);
            alert('Failed to delete performance review. Please try again.');
        }
    };

    const getEmployeeName = (employeeId) => {
        const employee = employees.find(emp => emp.employeeId === employeeId);
        return employee ? `${employee.firstName} ${employee.lastName}` : employeeId;
    };

    const getStatusBadge = (status) => {
        const config = {
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' },
            'IN_PROGRESS': { color: 'bg-blue-100 text-blue-800', label: 'In Progress' },
            'COMPLETED': { color: 'bg-green-100 text-green-800', label: 'Completed' },
            'APPROVED': { color: 'bg-purple-100 text-purple-800', label: 'Approved' },
        };

        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[status]?.label || status}
            </span>
        );
    };

    const getRatingStars = (rating) => {
        if (!rating) return null;

        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;

        for (let i = 0; i < 5; i++) {
            if (i < fullStars) {
                stars.push(<Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />);
            } else if (i === fullStars && hasHalfStar) {
                stars.push(<Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />);
            } else {
                stars.push(<Star key={i} className="h-4 w-4 text-gray-300" />);
            }
        }

        return (
            <div className="flex items-center">
                <div className="flex">{stars}</div>
                <span className="ml-2 text-sm font-medium">{rating.toFixed(1)}</span>
            </div>
        );
    };

    const filteredReviews = reviews.filter(review => {
        if (filters.employeeId !== 'all' && review.employeeId !== filters.employeeId) return false;
        if (filters.status !== 'all' && review.reviewStatus !== filters.status) return false;
        if (filters.period !== 'all' && review.reviewPeriod !== filters.period) return false;
        if (filters.minRating && (!review.overallRating || review.overallRating < parseFloat(filters.minRating))) return false;
        return true;
    });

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
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Reviews</h3>
                <p className="text-gray-500 mb-6">{error}</p>
                <button
                    onClick={fetchData}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const columns = [
        {
            field: 'employee',
            header: 'Employee',
            sortable: true,
            render: (_, review) => (
                <div className="flex items-center">
                    <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">
                            {getEmployeeName(review.employeeId).charAt(0)}
                        </span>
                    </div>
                    <div className="ml-3">
                        <div className="text-sm font-medium text-gray-900">
                            {getEmployeeName(review.employeeId)}
                        </div>
                        <div className="text-sm text-gray-500">{review.employeeId}</div>
                    </div>
                </div>
            )
        },
        {
            field: 'reviewPeriod',
            header: 'Review Period',
            sortable: true,
            render: (value, review) => (
                <>
                    <div className="text-sm text-gray-900">{value}</div>
                    <div className="text-sm text-gray-500">{review.reviewDate}</div>
                </>
            )
        },
        {
            field: 'rating',
            header: 'Rating',
            sortable: true,
            render: (_, review) => getRatingStars(review.overallRating)
        },
        {
            field: 'reviewerName',
            header: 'Reviewer',
            sortable: true,
            render: (value) => value || 'Not assigned'
        },
        {
            field: 'reviewStatus',
            header: 'Status',
            sortable: true,
            render: (value) => getStatusBadge(value)
        },
        {
            field: 'createdAt',
            header: 'Date',
            sortable: true,
            render: (value) => new Date(value).toLocaleDateString()
        }
    ];

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {isAdmin ? 'Performance Reviews' : 'My Performance Reviews'}
                    </h1>
                    <p className="text-gray-600">
                        {isAdmin ? 'Manage and track employee performance evaluations' : 'View your performance history and feedback'}
                    </p>
                </div>
                {isAdmin && (
                    <Link
                        to="/performance/new"
                        className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                        <Target className="h-5 w-5 mr-2" />
                        New Review
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {isAdmin && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Employee
                            </label>
                            <select
                                value={filters.employeeId}
                                onChange={(e) => setFilters({ ...filters, employeeId: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Employees</option>
                                {employees.map(emp => (
                                    <option key={emp.employeeId} value={emp.employeeId}>
                                        {emp.firstName} {emp.lastName}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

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
                            <option value="PENDING">Pending</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="APPROVED">Approved</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Period
                        </label>
                        <select
                            value={filters.period}
                            onChange={(e) => setFilters({ ...filters, period: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Periods</option>
                            <option value="Q1">Q1</option>
                            <option value="Q2">Q2</option>
                            <option value="Q3">Q3</option>
                            <option value="Q4">Q4</option>
                            <option value="ANNUAL">Annual</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Min Rating
                        </label>
                        <select
                            value={filters.minRating}
                            onChange={(e) => setFilters({ ...filters, minRating: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Any Rating</option>
                            <option value="4.5">4.5+ Stars</option>
                            <option value="4.0">4.0+ Stars</option>
                            <option value="3.5">3.5+ Stars</option>
                            <option value="3.0">3.0+ Stars</option>
                        </select>
                    </div>
                </div>

                <div className="flex justify-end mt-4">
                    <button
                        onClick={() => setFilters({ employeeId: isAdmin ? 'all' : user?.employeeId, status: 'all', period: 'all', minRating: '' })}
                        className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center"
                    >
                        <Filter className="h-4 w-4 mr-2" />
                        Clear Filters
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Target className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Total Reviews</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {isAdmin ? filteredReviews.length : (metrics?.totalReviews || filteredReviews.length)}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Avg Rating</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {isAdmin
                            ? (filteredReviews.length > 0
                                ? (filteredReviews.reduce((sum, r) => sum + (r.overallRating || 0), 0) / filteredReviews.length).toFixed(1)
                                : '0.0')
                            : (metrics?.averageRating?.toFixed(1) || '0.0')}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Star className="h-5 w-5 text-yellow-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Completed</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {isAdmin
                            ? filteredReviews.filter(r => r.reviewStatus === 'COMPLETED').length
                            : (metrics?.completedReviews || filteredReviews.filter(r => r.reviewStatus === 'COMPLETED').length)}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Target className="h-5 w-5 text-red-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Pending</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {isAdmin
                            ? filteredReviews.filter(r => r.reviewStatus === 'PENDING').length
                            : (metrics?.pendingReviews || filteredReviews.filter(r => r.reviewStatus === 'PENDING').length)}
                    </p>
                </div>
            </div>

            {/* Performance Reviews Table */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <DataTable
                    columns={columns}
                    data={filteredReviews}
                    loading={loading}
                    itemsPerPage={10}
                    totalPages={Math.ceil(filteredReviews.length / 10)}
                    rowActions={(review) => (
                        <div className="flex space-x-2">
                            <Link
                                to={`/performance/${review.id}`}
                                className="text-blue-600 hover:text-blue-900 p-1"
                                title="View Details"
                            >
                                <Eye className="h-4 w-4" />
                            </Link>
                            {isAdmin && (
                                <>
                                    <Link
                                        to={`/performance/${review.id}/edit`}
                                        className="text-green-600 hover:text-green-900 p-1"
                                        title="Edit"
                                    >
                                        <Edit className="h-4 w-4" />
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(review.id)}
                                        className="text-red-600 hover:text-red-900 p-1"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    emptyMessage="No performance reviews found."
                />
            </div>
        </div>
    );
};

export default PerformanceList;