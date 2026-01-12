import {
    Briefcase,
    ChevronRight,
    DollarSign,
    Eye,
    Home,
    Search,
    Send
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { applicationsAPI } from '../../api/applications';
import { departmentsAPI } from '../../api/departments';
import { positionsAPI } from '../../api/positions';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../common/LoadingSpinner';

const PositionOpenings = () => {
    const { user } = useAuth();
    const [positions, setPositions] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [appliedPositions, setAppliedPositions] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('all');
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, [user]); // Added user to dependency array to refetch applications if user changes

    const fetchData = async () => {
        try {
            setLoading(true);
            const [posData, deptData, appsData] = await Promise.all([
                positionsAPI.getAll(),
                departmentsAPI.getAll(),
                user?.employeeId ? applicationsAPI.getByEmployee(user.employeeId) : Promise.resolve([])
            ]);
            setPositions(Array.isArray(posData) ? posData : (posData.content || []));
            setDepartments(Array.isArray(deptData) ? deptData : (deptData.content || []));

            const appliedSet = new Set(appsData.map(app => app.positionId));
            setAppliedPositions(appliedSet);
        } catch (error) {
            console.error('Error fetching openings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (positionId, positionTitle) => {
        if (!user?.employeeId) return;

        try {
            setSubmitting(positionId);
            await applicationsAPI.apply({
                positionId: positionId,
                employeeId: user.employeeId
            });
            setAppliedPositions(prev => new Set(prev).add(positionId));
            alert(`Application for ${positionTitle} submitted successfully! Our recruitment team will review your profile.`);
        } catch (error) {
            console.error('Error applying:', error);
            alert(error.response?.data || 'Failed to submit application. Please try again.');
        } finally {
            setSubmitting(null);
        }
    };

    const filteredPositions = positions.filter(pos => {
        const matchesSearch = pos.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesDept = selectedDepartment === 'all' || pos.departmentId === parseInt(selectedDepartment);
        return matchesSearch && matchesDept;
    });

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-7xl mx-auto py-8 px-4">
            <div className="mb-8">
                <nav className="flex mb-4 text-sm text-gray-500">
                    <Link to="/dashboard" className="hover:text-blue-600 flex items-center">
                        <Home className="h-4 w-4 mr-1" /> Dashboard
                    </Link>
                    <ChevronRight className="h-4 w-4 mx-2" />
                    <span className="text-gray-800 font-medium">Position Openings</span>
                </nav>
                <h1 className="text-3xl font-bold text-gray-900">Career Opportunities</h1>
                <p className="text-gray-600 mt-2">Explore open roles and grow your career within the organization.</p>
            </div>

            {/* Filters */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search positions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                >
                    <option value="all">All Departments</option>
                    {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                </select>
            </div>

            {/* Openings Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPositions.map(pos => (
                    <div key={pos.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                        <div className="p-6 flex-1">
                            <div className="flex justify-between items-start mb-4">
                                <span className={`px-3 py-1 rounded-full text-xs font-bold ${pos.status === 'OPEN' ? 'bg-green-100 text-green-700' :
                                    pos.status === 'FILLED' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {pos.status}
                                </span>
                                <Briefcase className="h-5 w-5 text-gray-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">{pos.title}</h3>
                            <p className="text-sm text-gray-500 mb-4">
                                {departments.find(d => d.id === pos.departmentId)?.name || 'General'}
                            </p>

                            <div className="space-y-2 mb-6 text-sm text-gray-600">
                                <div className="flex items-center">
                                    <DollarSign className="h-4 w-4 mr-2 text-green-500" />
                                    {pos.salaryRangeMin && pos.salaryRangeMax
                                        ? `$${pos.salaryRangeMin.toLocaleString()} - $${pos.salaryRangeMax.toLocaleString()}`
                                        : 'Competitive'}
                                </div>
                                <div className="flex items-center">
                                    <Eye className="h-4 w-4 mr-2 text-blue-500" />
                                    {pos.level || 'Internal Position'}
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex gap-2">
                            <Link
                                to={`/careers/${pos.id}`}
                                className="flex-1 text-center py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-100 transition-colors"
                            >
                                View Details
                            </Link>
                            {pos.status === 'OPEN' && (
                                <button
                                    onClick={() => handleApply(pos.id, pos.title)}
                                    disabled={appliedPositions.has(pos.id) || submitting === pos.id}
                                    className={`flex-1 py-2 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-1 ${appliedPositions.has(pos.id)
                                        ? 'bg-green-100 text-green-700 cursor-not-allowed'
                                        : submitting === pos.id
                                            ? 'bg-blue-400 text-white cursor-wait'
                                            : 'bg-blue-600 text-white hover:bg-blue-700'
                                        }`}
                                >
                                    {appliedPositions.has(pos.id) ? (
                                        <>Applied</>
                                    ) : (
                                        <><Send className="h-4 w-4" /> Apply</>
                                    )}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredPositions.length === 0 && (
                <div className="text-center py-12">
                    <Briefcase className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No positions found matching your criteria.</p>
                </div>
            )}
        </div>
    );
};

export default PositionOpenings;
