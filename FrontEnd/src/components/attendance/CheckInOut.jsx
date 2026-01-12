import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { attendanceAPI } from '../../api/attendance';
import { employeesAPI } from '../../api/employees';
import { useAuth } from '../../hooks/useAuth';

const CheckInOut = () => {
    const { user, hasAnyRole } = useAuth();
    const [employeeId, setEmployeeId] = useState('');
    const [employee, setEmployee] = useState(null);
    const [attendance, setAttendance] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const [stats, setStats] = useState({ totalPresent: 0, onTime: 0, lateArrivals: 0 });
    const [employeeSummary, setEmployeeSummary] = useState(null);

    // Check if user is admin/hr who can check attendance for others
    const canCheckOthers = hasAnyRole(['ADMIN', 'HR']);

    useEffect(() => {
        // Auto-fill for logged in user
        if (user?.employeeId && !employeeId) {
            setEmployeeId(user.employeeId);
        }
        fetchDailyStats();
    }, [user]);

    const fetchDailyStats = async () => {
        try {
            const data = await attendanceAPI.getDailyStats();
            setStats(data);
        } catch (error) {
            console.error('Failed to fetch stats', error);
        }
    };

    useEffect(() => {
        if (employeeId) {
            checkEmployeeAttendance();
        }
    }, [employeeId]);

    const checkEmployeeAttendance = async () => {
        try {
            setLoading(true);
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

            // Get employee details
            const empData = await employeesAPI.getByEmployeeId(employeeId);
            setEmployee(empData);

            // Get today's attendance
            const attData = await attendanceAPI.getEmployeeAttendance(employeeId, today);

            if (attData && attData.length > 0) {
                const sortedAtt = attData.sort((a, b) => b.id - a.id);
                const latest = sortedAtt[0];
                if (!latest.checkOut) {
                    setAttendance(latest);
                } else {
                    setAttendance(latest);
                }
            } else {
                setAttendance(null);
            }

            // If admin, fetch historical summary
            if (canCheckOthers) {
                const startDate = new Date();
                startDate.setDate(startDate.getDate() - 30);
                const endDate = new Date();

                const fmtStartDate = startDate.toISOString().split('T')[0];
                const fmtEndDate = endDate.toISOString().split('T')[0];

                const summary = await attendanceAPI.getAttendanceSummary(employeeId, fmtStartDate, fmtEndDate);
                setEmployeeSummary(summary);
            }
        } catch (error) {
            setEmployee(null);
            setAttendance(null);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckIn = async () => {
        try {
            setLoading(true);
            const now = new Date();
            const checkInTime = now.toTimeString().split(' ')[0];

            const attendanceData = {
                employeeId,
                date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`,
                checkIn: checkInTime,
                status: 'PRESENT',
                dayOfWeek: now.toLocaleDateString('en-US', { weekday: 'long' }),
            };

            await attendanceAPI.recordAttendance(attendanceData);
            setMessage({ type: 'success', text: 'Checked in successfully!' });
            checkEmployeeAttendance();
            fetchDailyStats();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to check in. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleCheckOut = async () => {
        try {
            setLoading(true);
            const now = new Date();
            const checkOutTime = now.toTimeString().split(' ')[0];

            const updatedAttendance = {
                ...attendance,
                checkOut: checkOutTime,
                hoursWorked: calculateHours(attendance.checkIn, checkOutTime),
            };

            await attendanceAPI.update(attendance.id, updatedAttendance);
            setMessage({ type: 'success', text: 'Checked out successfully!' });
            checkEmployeeAttendance();
            fetchDailyStats();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to check out. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const handleBreak = async () => {
        await handleCheckOut();
        setMessage({ type: 'success', text: 'Break started. Timer paused.' });
    };

    const handleCompleteDay = async () => {
        try {
            setLoading(true);
            if (status === 'CHECKED_IN' && attendance) {
                await handleCheckOut();
            }
            const result = await attendanceAPI.completeDay(employeeId);
            const hours = result.totalHours ? result.totalHours.toFixed(2) : "0.00";
            setMessage({ type: 'success', text: `Day Completed! Total Work: ${hours} hours.` });
            setAttendance(null);
            fetchDailyStats();
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to complete day.' });
        } finally {
            setLoading(false);
        }
    };

    const calculateHours = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return 0;
        const [inHour, inMinute] = checkIn.split(':').map(Number);
        const [outHour, outMinute] = checkOut.split(':').map(Number);
        let hours = outHour - inHour;
        let minutes = outMinute - inMinute;
        if (minutes < 0) { hours -= 1; minutes += 60; }
        return hours + (minutes / 60);
    };

    const getCurrentStatus = () => {
        if (!attendance) return 'NOT_CHECKED_IN';
        if (attendance.checkIn && !attendance.checkOut) return 'CHECKED_IN';
        if (attendance.checkIn && attendance.checkOut) return 'COMPLETED';
        return 'NOT_CHECKED_IN';
    };

    const status = getCurrentStatus();

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">
                    {canCheckOthers ? 'Attendance Tracker' : 'Check In / Check Out'}
                </h1>
                <p className="text-gray-600">
                    {canCheckOthers ? 'Monitor employee attendance and historical stats' : 'Mark employee attendance for today'}
                </p>
            </div>

            {/* Employee Search */}
            {canCheckOthers && (
                <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Find Employee</h2>
                    <div className="flex items-center space-x-4">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={employeeId}
                                onChange={(e) => setEmployeeId(e.target.value)}
                                placeholder="Enter Employee ID"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <button
                            onClick={checkEmployeeAttendance}
                            disabled={loading || !employeeId}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Search
                        </button>
                    </div>
                </div>
            )}

            {message.text && (
                <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                    }`}>
                    <div className="flex items-center">
                        {message.type === 'success' ? (
                            <CheckCircle className="h-5 w-5 mr-2" />
                        ) : (
                            <AlertCircle className="h-5 w-5 mr-2" />
                        )}
                        {message.text}
                    </div>
                </div>
            )}

            {/* Employee Info */}
            {employee && (
                <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center">
                            <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-2xl font-bold text-blue-600">
                                    {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                </span>
                            </div>
                            <div className="ml-4">
                                <h3 className="text-xl font-semibold text-gray-800">
                                    {employee.firstName} {employee.lastName}
                                </h3>
                                <p className="text-gray-600">ID: {employee.employeeId} • {employee.department}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-gray-500">Today</p>
                            <p className="text-lg font-semibold">
                                {new Date().toLocaleDateString('en-US', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>

                    {/* Admin Historical Stats */}
                    {canCheckOthers && employeeSummary && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Days</p>
                                <p className="text-xl font-black text-slate-800">{employeeSummary.totalDays}</p>
                            </div>
                            <div className="p-4 bg-green-50 rounded-xl border border-green-100">
                                <p className="text-xs font-bold text-green-600 uppercase tracking-widest mb-1">On-Time</p>
                                <p className="text-xl font-black text-green-700">{employeeSummary.presentDays}</p>
                            </div>
                            <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-100">
                                <p className="text-xs font-bold text-yellow-600 uppercase tracking-widest mb-1">Late Arrivals</p>
                                <p className="text-xl font-black text-yellow-700">{employeeSummary.lateDays}</p>
                            </div>
                            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                                <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">Attendance Rate</p>
                                <p className="text-xl font-black text-blue-700">{employeeSummary.attendanceRate?.toFixed(1)}%</p>
                            </div>
                        </div>
                    )}

                    {/* Attendance Status */}
                    <div className={`p-6 rounded-lg mb-6 ${status === 'NOT_CHECKED_IN' ? 'bg-yellow-50 border border-yellow-200' :
                        status === 'CHECKED_IN' ? 'bg-blue-50 border border-blue-200' :
                            'bg-green-50 border border-green-200'
                        }`}>
                        <div className="flex items-center justify-between">
                            <div>
                                <h4 className="text-lg font-semibold mb-2">Current Status</h4>
                                <div className="flex items-center">
                                    <div className={`h-3 w-3 rounded-full mr-2 ${status === 'NOT_CHECKED_IN' ? 'bg-yellow-500' :
                                        status === 'CHECKED_IN' ? 'bg-blue-500' : 'bg-green-500'
                                        }`}></div>
                                    <span className="font-medium">
                                        {status === 'NOT_CHECKED_IN' ? 'Not Checked In' :
                                            status === 'CHECKED_IN' ? 'Currently Working' :
                                                status === 'READY_TO_CHECK_IN' ? 'Checked Out (Can Check In)' : 'Completed'}
                                    </span>
                                </div>
                            </div>
                            <div className="text-right">
                                {attendance?.checkIn && (
                                    <p className="text-sm text-gray-600">Check-in: {attendance.checkIn}</p>
                                )}
                                {attendance?.checkOut && (
                                    <p className="text-sm text-gray-600">Check-out: {attendance.checkOut}</p>
                                )}
                                {typeof attendance?.hoursWorked === 'number' && (
                                    <p className="text-sm font-medium text-gray-800">
                                        Hours: {attendance.hoursWorked.toFixed(1)}h
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons (Hidden for Admin/Search View) */}
                    {!canCheckOthers && (
                        <div className="flex justify-center">
                            {status === 'NOT_CHECKED_IN' && (
                                <button
                                    onClick={handleCheckIn}
                                    disabled={loading}
                                    className="px-10 py-5 bg-green-600 text-white rounded-2xl hover:bg-green-700 transition-all shadow-lg shadow-green-200 transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 flex flex-col items-center min-w-[200px]"
                                >
                                    <Clock className="h-10 w-10 mb-2" />
                                    <span className="text-xl font-bold">Check In</span>
                                    <span className="text-sm opacity-80">Start your work session</span>
                                </button>
                            )}

                            {status === 'CHECKED_IN' && (
                                <button
                                    onClick={handleCheckOut}
                                    disabled={loading}
                                    className="px-10 py-5 bg-red-600 text-white rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-200 transform hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 flex flex-col items-center min-w-[200px]"
                                >
                                    <XCircle className="h-10 w-10 mb-2" />
                                    <span className="text-xl font-bold">Check Out</span>
                                    <span className="text-sm opacity-80">End your work session</span>
                                </button>
                            )}

                            {status === 'COMPLETED' && (
                                <div className="text-center p-4 bg-gray-50 rounded-xl border border-gray-100 flex items-center text-gray-500">
                                    <CheckCircle className="h-5 w-5 mr-3 text-green-500" />
                                    <span className="font-medium">You have completed your session for today.</span>
                                </div>
                            )}
                        </div>
                    )}

                    {canCheckOthers && (
                        <div className="flex justify-center p-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                            <p className="text-gray-500 text-sm font-medium italic">
                                Administrative View: Stats and status displayed for tracking purposes.
                            </p>
                        </div>
                    )}
                </div>
            )}

            {/* Recent Activity - Hidden for Admins */}
            {!canCheckOthers && (
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Today's Summary</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <div className="flex items-center">
                                <Clock className="h-5 w-5 text-blue-600 mr-2" />
                                <span className="font-medium">Total Present</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{stats.totalPresent}</p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                            <div className="flex items-center">
                                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                                <span className="font-medium">On Time</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{stats.onTime}</p>
                        </div>
                        <div className="bg-red-50 p-4 rounded-lg">
                            <div className="flex items-center">
                                <XCircle className="h-5 w-5 text-red-600 mr-2" />
                                <span className="font-medium">Late Arrivals</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{stats.lateArrivals}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CheckInOut;