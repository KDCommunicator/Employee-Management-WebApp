import { CheckCircle, ChevronLeft, Clock, Edit, FileText, User, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { leaveAPI } from '../../api/leave';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const LeaveManagementDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [leaveRequest, setLeaveRequest] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const leaveData = await leaveAPI.getById(id);
            setLeaveRequest(leaveData);

            if (leaveData.employeeId) {
                try {
                    const empData = await employeesAPI.getByEmployeeId(leaveData.employeeId);
                    setEmployee(empData);
                } catch (empErr) {
                    console.error('Error fetching employee for leave detail:', empErr);
                    // Continue even if employee fetch fails
                }
            }
        } catch (err) {
            console.error('Error fetching leave details:', err);
            setError('Failed to load leave request details.');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async () => {
        try {
            await leaveAPI.approve(id);
            fetchData(); // Refresh
        } catch (err) {
            alert('Failed to approve: ' + err.message);
        }
    };

    const handleReject = async () => {
        try {
            await leaveAPI.reject(id);
            fetchData(); // Refresh
        } catch (err) {
            alert('Failed to reject: ' + err.message);
        }
    };

    const getStatusBadge = (status) => {
        const config = {
            'APPROVED': { color: 'bg-green-100 text-green-800', icon: CheckCircle },
            'PENDING': { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
            'REJECTED': { color: 'bg-red-100 text-red-800', icon: XCircle },
        };
        const Icon = config[status]?.icon || Clock;
        return (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config[status]?.color || 'bg-gray-100 text-gray-800'}`}>
                <Icon className="h-4 w-4 mr-2" />
                {status}
            </span>
        );
    };

    if (loading) return <LoadingSpinner />;

    if (error || !leaveRequest) {
        return (
            <div className="max-w-4xl mx-auto p-6 bg-red-50 text-red-700 rounded-2xl border border-red-100">
                <p className="flex items-center">
                    <XCircle className="h-5 w-5 mr-2" />
                    {error || 'Leave request not found.'}
                </p>
                <button
                    onClick={() => navigate('/attendance/leave')}
                    className="mt-4 text-sm font-medium hover:underline"
                >
                    Back to Leave Management
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={() => navigate('/attendance/leave')}
                    className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                >
                    <ChevronLeft className="h-5 w-5 mr-1" />
                    Back to Leave Management
                </button>
                <div className="flex space-x-3">
                    {user?.employeeId === leaveRequest?.employeeId && leaveRequest?.status === 'PENDING' && (
                        <button
                            onClick={() => navigate(`/attendance/leave/edit/${id}`)}
                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center shadow-sm transition-all"
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Request
                        </button>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 mb-6">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">Leave Request Details</h2>
                        <p className="text-gray-500 text-sm">Request #{id}</p>
                    </div>
                    {getStatusBadge(leaveRequest.status)}
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Employee Info */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Employee Information</h3>
                        <div className="flex items-center p-4 bg-gray-50 rounded-lg border border-gray-100">
                            <div className="p-3 bg-blue-100 rounded-full mr-4">
                                <User className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-bold text-gray-800">
                                    {employee ? `${employee.firstName} ${employee.lastName}` : leaveRequest.employeeId}
                                </p>
                                <p className="text-sm text-gray-500">{leaveRequest.employeeId}</p>
                                {employee?.department && (
                                    <p className="text-xs text-blue-600 font-medium">{employee.department}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Leave Type & Duration */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Leave Summary</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-gray-500">Leave Type</span>
                                <span className="font-medium text-gray-800">{leaveRequest.leaveType}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-gray-500">Start Date</span>
                                <span className="font-medium text-gray-800">
                                    {new Date(leaveRequest.startDate).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-gray-50">
                                <span className="text-gray-500">End Date</span>
                                <span className="font-medium text-gray-800">
                                    {new Date(leaveRequest.endDate).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-gray-500">Total Duration</span>
                                <span className="font-bold text-blue-600">{leaveRequest.days || 'N/A'} Days</span>
                            </div>
                        </div>
                    </div>

                    {/* Reason */}
                    <div className="md:col-span-2">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Reason for Leave</h3>
                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-gray-700 italic">
                            "{leaveRequest.reason || 'No reason provided'}"
                        </div>
                    </div>

                    {/* Submission Info */}
                    <div className="md:col-span-2 flex items-center text-sm text-gray-500 pt-4 border-t border-gray-50">
                        <FileText className="h-4 w-4 mr-2" />
                        Applied on {leaveRequest.appliedOn ? new Date(leaveRequest.appliedOn).toLocaleDateString() : 'N/A'}
                    </div>
                </div>

                {/* Actions */}
                {user?.role === 'ADMIN' && leaveRequest.status === 'PENDING' && (
                    <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end space-x-3">
                        <button
                            onClick={handleReject}
                            className="px-6 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 font-medium transition-colors"
                        >
                            Reject Request
                        </button>
                        <button
                            onClick={handleApprove}
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors shadow-sm"
                        >
                            Approve Request
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeaveManagementDetail;
