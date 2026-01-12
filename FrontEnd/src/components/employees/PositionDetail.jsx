import {
    ArrowLeft,
    Briefcase,
    Building,
    CheckCircle2,
    DollarSign,
    Edit,
    Home,
    Search,
    Users
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { applicationsAPI } from '../../api/applications';
import { departmentsAPI } from '../../api/departments';
import { employeesAPI } from '../../api/employees';
import { positionsAPI } from '../../api/positions';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../common/LoadingSpinner';

const PositionDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    const [loading, setLoading] = useState(true);
    const [position, setPosition] = useState(null);
    const [department, setDepartment] = useState(null);
    const [applicants, setApplicants] = useState([]);
    const [hasApplied, setHasApplied] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [assignedEmployees, setAssignedEmployees] = useState([]);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchPositionDetails();
    }, [id]);

    const fetchPositionDetails = async () => {
        try {
            setLoading(true);
            setError(null);

            const posData = await positionsAPI.getById(id);
            setPosition(posData);

            const [deptData, appsData, appliedStatus] = await Promise.all([
                posData.departmentId ? departmentsAPI.getById(posData.departmentId) : Promise.resolve(null),
                isAdmin ? applicationsAPI.getByPosition(id) : Promise.resolve([]),
                !isAdmin && user?.employeeId ? applicationsAPI.checkApplication(id, user.employeeId) : Promise.resolve(false)
            ]);

            setDepartment(deptData);
            setHasApplied(appliedStatus);

            if (isAdmin && appsData.length > 0) {
                const applicantDetails = await Promise.all(
                    appsData.map(async (app) => {
                        try {
                            const emp = await employeesAPI.getByEmployeeId(app.employeeId);
                            return { ...app, employee: emp };
                        } catch (e) {
                            return { ...app, employee: { firstName: 'Unknown', lastName: 'Employee', employeeId: app.employeeId } };
                        }
                    })
                );
                setApplicants(applicantDetails);
            }

            const allEmpData = await employeesAPI.getAll();
            const employees = Array.isArray(allEmpData) ? allEmpData : (allEmpData.content || []);
            // Link by Job Title (matches pattern in Position.jsx)
            const matchedEmployees = employees.filter(emp => emp.jobTitle === posData.title);
            setAssignedEmployees(matchedEmployees);

        } catch (err) {
            console.error('Error fetching position details:', err);
            setError('Could not load position details. It may have been deleted or moved.');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async () => {
        if (!user?.employeeId) return;
        try {
            setSubmitting(true);
            await applicationsAPI.apply({
                positionId: id,
                employeeId: user.employeeId
            });
            setHasApplied(true);
            alert('Application submitted successfully!');
        } catch (error) {
            console.error('Error applying:', error);
            alert(error.response?.data || 'Failed to submit application.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    if (error || !position) {
        return (
            <div className="text-center py-20 px-4">
                <div className="bg-red-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Briefcase className="h-10 w-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">{error || 'Position Not Found'}</h2>
                <button
                    onClick={() => navigate(isAdmin ? '/employees/positions' : '/careers')}
                    className="mt-6 px-8 py-3 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all"
                >
                    Back to Positions
                </button>
            </div>
        );
    }

    const formatCurrency = (amount) => {
        if (!amount) return 'N/A';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'OPEN': return 'bg-green-100 text-green-800 border-green-200';
            case 'FILLED': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'ON_HOLD': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'CLOSED': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    return (
        <div className="max-w-6xl mx-auto py-8 px-4">
            {/* Breadcrumb & Navigation */}
            <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-8 overflow-x-auto whitespace-nowrap pb-2">
                {isAdmin ? (
                    <>
                        <Link to="/employees" className="hover:text-blue-600 flex items-center transition-colors font-medium">
                            <Home className="h-4 w-4 mr-1" />
                            Employees
                        </Link>
                        <span>/</span>
                        <Link to="/employees/positions" className="hover:text-blue-600 transition-colors font-medium">Positions</Link>
                    </>
                ) : (
                    <Link to="/careers" className="hover:text-blue-600 flex items-center transition-colors font-medium">
                        <Briefcase className="h-4 w-4 mr-1" />
                        Careers
                    </Link>
                )}
                <span>/</span>
                <span className="text-gray-800 font-bold">{position.title}</span>
            </nav>

            {/* Main Header Card */}
            <div className="bg-white rounded-3xl shadow-xl shadow-blue-50/50 border border-gray-100 overflow-hidden mb-8">
                <div className="p-8 md:p-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-start space-x-6">
                            <div className="bg-blue-600 p-5 rounded-2xl shadow-lg shadow-blue-200">
                                <Briefcase className="h-10 w-10 text-white" />
                            </div>
                            <div>
                                <div className="flex items-center space-x-3 mb-2 flex-wrap">
                                    <h1 className="text-3xl font-extrabold text-gray-900 leading-tight">
                                        {position.title}
                                    </h1>
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(position.status)}`}>
                                        {position.status}
                                    </span>
                                </div>
                                <div className="flex items-center text-gray-600 font-medium space-x-4 flex-wrap">
                                    <div className="flex items-center">
                                        <Building className="h-4 w-4 mr-2" />
                                        {department?.name || 'Unassigned Department'}
                                    </div>
                                    {position.level && (
                                        <div className="flex items-center">
                                            <div className="w-1.5 h-1.5 bg-gray-300 rounded-full mr-4 hidden md:block"></div>
                                            <span>{position.level}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3">
                            {isAdmin && (
                                <Link
                                    to={`/employees/positions/${id}/edit`}
                                    className="flex-1 md:flex-none flex items-center justify-center px-6 py-3 bg-white border-2 border-gray-100 text-gray-700 font-bold rounded-2xl hover:bg-gray-50 transition-all active:scale-95"
                                >
                                    <Edit className="h-5 w-5 mr-2" />
                                    Edit Role
                                </Link>
                            )}
                            {!isAdmin && position.status === 'OPEN' && (
                                <button
                                    onClick={handleApply}
                                    disabled={hasApplied || submitting}
                                    className={`flex-1 md:flex-none flex items-center justify-center px-8 py-3 font-bold rounded-2xl shadow-lg transition-all active:scale-95 ${hasApplied
                                        ? 'bg-green-100 text-green-700 cursor-not-allowed shadow-none'
                                        : submitting
                                            ? 'bg-blue-400 text-white cursor-wait'
                                            : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100'
                                        }`}
                                >
                                    {hasApplied ? 'Applied' : 'Apply Now'}
                                </button>
                            )}
                        </div>
                    </div>

                    {isAdmin && applicants.length > 0 && (
                        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 mt-8">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
                                <Users className="h-5 w-5 mr-2 text-blue-500" />
                                Applicants ({applicants.length})
                            </h2>
                            <div className="space-y-4">
                                {applicants.map((applicant) => (
                                    <div key={applicant.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition-colors">
                                        <div className="flex items-center space-x-4">
                                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                                {applicant.employee.firstName?.[0]}{applicant.employee.lastName?.[0]}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-900">
                                                    {applicant.employee.firstName} {applicant.employee.lastName}
                                                </p>
                                                <p className="text-xs text-gray-500 font-mono">{applicant.employeeId}</p>
                                            </div>
                                        </div>
                                        <div className="text-right text-xs text-gray-400">
                                            Applied {new Date(applicant.appliedAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12 border-t border-gray-50 pt-10">
                        <div className="p-4 rounded-2xl bg-blue-50/30">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Employment</p>
                            <p className="text-lg font-bold text-gray-800">{position.employmentType?.replace('_', ' ')}</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-green-50/30">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Staff Count</p>
                            <p className="text-lg font-bold text-gray-800">{assignedEmployees.length} Active</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-purple-50/30 md:col-span-2">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Salary Budget</p>
                            <div className="flex items-center text-lg font-bold text-gray-800">
                                <DollarSign className="h-5 w-5 mr-1 text-green-600" />
                                {formatCurrency(position.salaryRangeMin)} - {formatCurrency(position.salaryRangeMax)}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Details */}
                <div className="lg:col-span-2 space-y-8">
                    <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                            <CheckCircle2 className="h-6 w-6 mr-3 text-blue-600 font-bold" />
                            Role Overview
                        </h2>

                        <div className="space-y-8">
                            {position.description && (
                                <div>
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Description</h3>
                                    <p className="text-gray-600 leading-relaxed text-lg whitespace-pre-wrap">{position.description}</p>
                                </div>
                            )}

                            {position.responsibilities && (
                                <div>
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Key Responsibilities</h3>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap bg-gray-50/50 p-6 rounded-2xl border border-dashed border-gray-200">{position.responsibilities}</p>
                                </div>
                            )}

                            {position.requirements && (
                                <div>
                                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-3">Requirements & Skills</h3>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{position.requirements}</p>
                                </div>
                            )}
                        </div>
                    </section>
                </div>

                {/* Right Column: Employees */}
                <div className="space-y-8">
                    <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm sticky top-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                <Users className="h-6 w-6 mr-3 text-purple-600" />
                                Assigned Staff
                            </h2>
                            <span className="bg-gray-100 text-gray-600 text-xs font-bold px-2 py-1 rounded-lg">
                                {assignedEmployees.length}
                            </span>
                        </div>

                        {assignedEmployees.length > 0 ? (
                            <div className="space-y-4">
                                {assignedEmployees.map(emp => (
                                    <div
                                        key={emp.id}
                                        className="flex items-center p-4 rounded-2xl border-2 border-transparent transition-all group"
                                    >
                                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg mr-4 shadow-md shadow-blue-100 transition-transform">
                                            {emp.firstName?.[0]}{emp.lastName?.[0]}
                                        </div>
                                        <div className="flex-1 overflow-hidden">
                                            <p className="font-bold text-gray-800 truncate transition-colors">
                                                {emp.firstName} {emp.lastName}
                                            </p>
                                            <p className="text-sm text-gray-500 flex items-center">
                                                ID: {emp.employeeId}
                                            </p>
                                        </div>
                                        {isAdmin && (
                                            <Link to={`/employees/${emp.employeeId || emp.id}`} className="hover:bg-blue-50/30 p-2 rounded-xl transition-colors">
                                                <ArrowLeft className="h-4 w-4 text-gray-300 group-hover:text-blue-500 rotate-180 transition-all font-semibold" />
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-100">
                                <Search className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                                <p className="text-gray-500 font-medium">No employees currently hold this position.</p>
                            </div>
                        )}

                        {isAdmin && (
                            <Link
                                to={`/employees?jobTitle=${position.title}`}
                                className="mt-8 w-full flex items-center justify-center py-3 text-blue-600 font-bold hover:bg-blue-50 rounded-2xl transition-all"
                            >
                                Advanced Staff Search
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PositionDetail;
