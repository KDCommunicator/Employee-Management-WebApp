import { Calendar, CheckCircle, Clock, TrendingUp, Users, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { attendanceAPI } from '../../api/attendance';
import { useAuth } from '../../hooks/useAuth';

const AttendanceDashboard = () => {
    const { user, hasAnyRole } = useAuth();
    const navigate = useNavigate();
    const isAdmin = hasAnyRole(['ADMIN', 'HR']);

    const [stats, setStats] = useState({
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
        avgHours: 0,
        attendanceRate: 0
    });
    const [recentAttendance, setRecentAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchAttendanceData();
        }
    }, [user]);

    const fetchAttendanceData = async () => {
        try {
            setLoading(true);
            let data = [];

            if (isAdmin) {
                // Admin: Fetch all employees' attendance for today
                const response = await attendanceAPI.getTodayAttendance();
                data = Array.isArray(response) ? response : [];

                const totalEmployees = data.length || 1;

                const present = data.filter(att => att.status === 'PRESENT').length;
                const absent = data.filter(att => att.status === 'ABSENT').length;
                const late = data.filter(att => att.lateMinutes > 0 || att.status === 'LATE').length;
                const avgHours = data.reduce((sum, att) => sum + (Number(att.hoursWorked) || 0), 0) / (data.length || 1);

                setStats({
                    total: data.length,
                    present,
                    absent,
                    late,
                    avgHours: avgHours.toFixed(1),
                    attendanceRate: ((present / (data.length || 1)) * 100).toFixed(0)
                });
                setRecentAttendance(data);
            } else {
                // Employee: Fetch purely their own history
                if (!user?.employeeId) {
                    console.warn("User has no employeeId");
                    setRecentAttendance([]);
                    return;
                }

                const response = await attendanceAPI.getEmployeeAttendance(user.employeeId);
                data = Array.isArray(response) ? response : [];

                // Sort by date desc
                data.sort((a, b) => new Date(b.date) - new Date(a.date));

                const totalDays = data.length || 1;
                const present = data.filter(att => att.status === 'PRESENT').length;
                const late = data.filter(att => att.status === 'LATE').length;

                // Safe average calculation
                const hoursRecords = data.filter(a => a.hoursWorked && !isNaN(a.hoursWorked));
                const totalHours = hoursRecords.reduce((sum, att) => sum + Number(att.hoursWorked), 0);
                const avgHours = hoursRecords.length > 0 ? totalHours / hoursRecords.length : 0;

                setStats({
                    total: totalDays,
                    present,
                    late,
                    avgHours: avgHours.toFixed(1),
                    attendanceRate: ((present / totalDays) * 100).toFixed(0)
                });

                setRecentAttendance(data.slice(0, 10));
            }

        } catch (error) {
            console.error('Error fetching attendance data:', error);
            // Don't crash the UI, just show empty state
            setRecentAttendance([]);
        } finally {
            setLoading(false);
        }
    };

    const adminCards = [
        {
            title: 'Present Today',
            value: stats.present,
            icon: <CheckCircle className="h-6 w-6 text-green-600" />,
            color: 'bg-green-50',
            change: 'Global View',
        },
        {
            title: 'Absent Today',
            value: stats.absent,
            icon: <XCircle className="h-6 w-6 text-red-600" />,
            color: 'bg-red-50',
            change: 'Global View',
        },
        {
            title: 'Late Today',
            value: stats.late,
            icon: <Clock className="h-6 w-6 text-yellow-600" />,
            color: 'bg-yellow-50',
            change: 'Needs Attention',
        },
        {
            title: 'Avg Hours (Team)',
            value: stats.avgHours,
            icon: <TrendingUp className="h-6 w-6 text-blue-600" />,
            color: 'bg-blue-50',
            change: 'Daily Average',
        },
    ];

    const employeeCards = [
        {
            title: 'My Attendance Rate',
            value: `${stats.attendanceRate}%`,
            icon: <CheckCircle className="h-6 w-6 text-green-600" />,
            color: 'bg-green-50',
            change: 'Overall',
        },
        {
            title: 'Days Present',
            value: stats.present,
            icon: <Users className="h-6 w-6 text-blue-600" />,
            color: 'bg-blue-50',
            change: 'Total Days',
        },
        {
            title: 'Late Arrivals',
            value: stats.late,
            icon: <Clock className="h-6 w-6 text-yellow-600" />,
            color: 'bg-yellow-50',
            change: 'Keep low!',
        },
        {
            title: 'Avg Daily Hours',
            value: `${stats.avgHours}h`,
            icon: <TrendingUp className="h-6 w-6 text-purple-600" />,
            color: 'bg-purple-50',
            change: 'My Average',
        },
    ];

    const cardsToDisplay = isAdmin ? adminCards : employeeCards;

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        {isAdmin ? 'Attendance Dashboard' : 'My Attendance History'}
                    </h1>
                    <p className="text-gray-600">
                        {isAdmin ? 'Monitor and manage employee attendance' : 'View your attendance records and statistics'}
                    </p>
                </div>
                <div className="flex space-x-3 mt-4 md:mt-0">
                    <button
                        onClick={() => navigate('/attendance/check-in-out')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                    >
                        {isAdmin ? 'Mark Attendance' : 'Check In / Out'}
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {cardsToDisplay.map((stat, index) => (
                    <div key={index} className={`${stat.color} rounded-2xl p-6 shadow-sm`}>
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                                <p className="text-2xl font-bold mt-2">{stat.value}</p>
                                <div className="flex items-center mt-2">
                                    <span className="text-sm font-medium text-gray-500">{stat.change}</span>
                                </div>
                            </div>
                            <div className="p-3 rounded-full bg-white">
                                {stat.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Attendance Table */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-800">
                        {isAdmin ? "Today's Attendance" : "Recent History"}
                    </h2>
                    <Calendar className="h-5 w-5 text-gray-400" />
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead>
                            <tr>
                                {isAdmin && (
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Employee
                                    </th>
                                )}
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Check-in
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Check-out
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Hours
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {recentAttendance.map((attendance) => (
                                <tr key={attendance.id} className="hover:bg-gray-50">
                                    {isAdmin && (
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                                                    <span className="text-sm font-bold text-blue-600">
                                                        {attendance.employeeName?.charAt(0) || 'E'}
                                                    </span>
                                                </div>
                                                <div className="ml-3">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {attendance.employeeName || attendance.employeeId}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                    )}
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.date}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.checkIn || '--:--'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.checkOut || '--:--'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {attendance.hoursWorked ? `${attendance.hoursWorked.toFixed(1)}h` : '--'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${attendance.status === 'PRESENT'
                                            ? 'bg-green-100 text-green-800'
                                            : attendance.status === 'ABSENT'
                                                ? 'bg-red-100 text-red-800'
                                                : attendance.status === 'LATE'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-gray-100 text-gray-800'
                                            }`}>
                                            {attendance.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {recentAttendance.length === 0 && (
                    <div className="text-center py-8">
                        <Clock className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-gray-500">No records found.</p>
                    </div>
                )}
            </div>

            {/* Quick Actions (Admin Only) */}
            {isAdmin && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Mark Attendance</h3>
                        <p className="text-gray-600 mb-4">Manually mark attendance for employees</p>
                        <button
                            onClick={() => navigate('/attendance/check-in-out')}
                            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                            Mark Now
                        </button>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Leave Management</h3>
                        <p className="text-gray-600 mb-4">View and manage leave requests</p>
                        <button
                            onClick={() => navigate('/attendance/leave')}
                            className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                        >
                            Manage Leaves
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AttendanceDashboard;