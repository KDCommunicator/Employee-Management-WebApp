import { BarChart, ClipboardList, Download, Edit, Eye, Filter, Plus, Share2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { surveysAPI } from '../api/surveys';
import LoadingSpinner from '../components/common/LoadingSpinner';
import DataTable from '../components/shared/DataTable';
import SurveyForm from '../components/surveys/SurveyForm';
import { useAuth } from '../contexts/AuthContext';

import SurveyDetails from './SurveyDetails';
import TakeSurvey from './TakeSurvey';

const SurveysPage = () => {
    return (
        <Routes>
            <Route index element={<SurveyList />} />
            <Route path="new" element={<SurveyForm />} />
            <Route path="edit/:id" element={<SurveyForm />} />
            <Route path=":id" element={<SurveyDetails />} />
            <Route path=":id/take" element={<TakeSurvey />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

const SurveyList = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';
    const [surveys, setSurveys] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filters, setFilters] = useState({
        status: 'all',
        type: 'all',
        search: ''
    });

    useEffect(() => {
        fetchSurveys();
    }, []);

    const fetchSurveys = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await surveysAPI.getAll();
            setSurveys(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching surveys:', error);
            setError(error.message || 'Failed to load surveys.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <LoadingSpinner />;
    }

    if (error) {
        return (
            <div className="text-center py-12 bg-white rounded-2xl shadow-sm max-w-7xl mx-auto mt-6">
                <div className="text-red-500 mb-4 text-4xl">⚠️</div>
                <h3 className="text-lg font-medium text-gray-700 mb-2">Error Loading Surveys</h3>
                <p className="text-gray-500 mb-6">{error}</p>
                <button
                    onClick={fetchSurveys}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const getStatusBadge = (status) => {
        const config = {
            'DRAFT': { color: 'bg-gray-100 text-gray-800', label: 'Draft' },
            'ACTIVE': { color: 'bg-green-100 text-green-800', label: 'Active' },
            'CLOSED': { color: 'bg-blue-100 text-blue-800', label: 'Closed' },
            'ARCHIVED': { color: 'bg-purple-100 text-purple-800', label: 'Archived' },
        };

        const configItem = config[status] || { color: 'bg-gray-100 text-gray-800', label: status };

        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${configItem.color}`}>
                {configItem.label}
            </span>
        );
    };

    const getTypeBadge = (type) => {
        const config = {
            'EMPLOYEE_SATISFACTION': { color: 'bg-blue-100 text-blue-800', label: 'Employee Satisfaction' },
            'FEEDBACK': { color: 'bg-green-100 text-green-800', label: 'Feedback' },
            'PERFORMANCE': { color: 'bg-purple-100 text-purple-800', label: 'Performance' },
            'TRAINING': { color: 'bg-yellow-100 text-yellow-800', label: 'Training' },
            'GENERAL': { color: 'bg-gray-100 text-gray-800', label: 'General' },
        };

        const configItem = config[type] || { color: 'bg-gray-100 text-gray-800', label: type };

        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${configItem.color}`}>
                {configItem.label}
            </span>
        );
    };

    const filteredSurveys = surveys.filter(survey => {
        if (filters.status !== 'all' && survey.status !== filters.status) return false;
        if (filters.type !== 'all' && survey.surveyType !== filters.type) return false;
        if (filters.search && !survey.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
        return true;
    });



    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {isAdmin ? 'Employee Surveys' : 'Pending Surveys'}
                    </h1>
                    <p className="text-gray-600">
                        {isAdmin ? 'Collect feedback and measure employee satisfaction' : 'Provide your feedback to help us improve'}
                    </p>
                </div>
                {isAdmin && (
                    <button
                        onClick={() => navigate('new')}
                        className="mt-4 md:mt-0 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                        <Plus className="h-5 w-5 mr-2" />
                        Create Survey
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                            <option value="DRAFT">Draft</option>
                            <option value="ACTIVE">Active</option>
                            <option value="CLOSED">Closed</option>
                            <option value="ARCHIVED">Archived</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Type
                        </label>
                        <select
                            value={filters.type}
                            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Types</option>
                            <option value="EMPLOYEE_SATISFACTION">Employee Satisfaction</option>
                            <option value="FEEDBACK">Feedback</option>
                            <option value="PERFORMANCE">Performance</option>
                            <option value="TRAINING">Training</option>
                            <option value="GENERAL">General</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Search
                        </label>
                        <input
                            type="text"
                            placeholder="Search surveys..."
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ status: 'all', type: 'all', search: '' })}
                            className="w-full px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            {/* Stats - HIDDEN FOR EMPLOYEES */}
            {isAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <ClipboardList className="h-5 w-5 text-blue-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Total Surveys</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">{surveys.length}</p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <BarChart className="h-5 w-5 text-green-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Active Surveys</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">
                            {surveys.filter(s => s.status === 'ACTIVE').length}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <Share2 className="h-5 w-5 text-purple-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Avg. Responses</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">
                            {surveys.length > 0
                                ? Math.round(surveys.reduce((sum, s) => sum + (s.responseCount || 0), 0) / surveys.length)
                                : 0}
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="flex items-center">
                            <ClipboardList className="h-5 w-5 text-orange-600 mr-2" />
                            <span className="text-sm font-medium text-gray-600">Completion Rate</span>
                        </div>
                        <p className="text-2xl font-bold mt-2">
                            {surveys.length > 0
                                ? Math.round(surveys.reduce((sum, s) => sum + (s.completionRate || 0), 0) / surveys.length) + '%'
                                : '0%'}
                        </p>
                    </div>
                </div>
            )}

            {/* Surveys Table */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                <DataTable
                    columns={[
                        {
                            field: 'title', header: 'Survey Title', sortable: true,
                            render: (value, row) => (
                                <button
                                    onClick={() => navigate(`/surveys/${row.id}`)}
                                    className="text-blue-600 hover:text-blue-900 hover:underline text-left font-medium"
                                >
                                    {value}
                                </button>
                            )
                        },
                        {
                            field: 'surveyType', header: 'Type', sortable: true,
                            render: (value) => getTypeBadge(value)
                        },
                        {
                            field: 'status', header: 'Status', sortable: true,
                            render: (value) => getStatusBadge(value)
                        },
                        { field: 'responseCount', header: 'Responses', sortable: true },
                        {
                            field: 'completionRate', header: 'Completion', sortable: true,
                            render: (value) => `${value || 0}%`
                        },
                        {
                            field: 'createdAt', header: 'Created', sortable: true,
                            render: (value) => new Date(value).toLocaleDateString()
                        },
                    ]}
                    data={filteredSurveys}
                    actions={(survey) => (
                        <div className="flex space-x-2">
                            <button
                                onClick={() => navigate(`${survey.id}/take`)}
                                className="text-orange-600 hover:text-orange-900 flex items-center gap-1 font-medium bg-orange-50 px-2 py-1 rounded"
                                title="Take Survey"
                            >
                                <ClipboardList className="h-4 w-4" />
                                {!isAdmin && <span className="text-xs font-bold uppercase">Respond</span>}
                            </button>
                            <button
                                onClick={() => navigate(`/surveys/${survey.id}`)}
                                className="text-blue-600 hover:text-blue-900"
                                title="View Details"
                            >
                                <Eye className="h-4 w-4" />
                            </button>
                            {isAdmin && (
                                <>
                                    <button
                                        onClick={() => navigate(`edit/${survey.id}`)}
                                        className="text-green-600 hover:text-green-900"
                                        title="Edit"
                                    >
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    <button className="text-purple-600 hover:text-purple-900" title="Share">
                                        <Share2 className="h-4 w-4" />
                                    </button>
                                    <button className="text-gray-600 hover:text-gray-900" title="Download">
                                        <Download className="h-4 w-4" />
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                    emptyMessage="No surveys found. Create your first survey to get started."
                    itemsPerPage={10}
                    totalPages={Math.ceil(filteredSurveys.length / 10)}
                />
            </div>
        </div>
    );
};

export default SurveysPage;