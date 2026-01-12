import {
    addMonths,
    endOfMonth,
    endOfWeek,
    format,
    isSameDay,
    isSameMonth,
    isToday,
    parseISO,
    startOfMonth,
    startOfWeek,
    subMonths
} from 'date-fns';
import { CheckCircle, ChevronLeft, ChevronRight, Clock, DollarSign, Plus, TrendingUp, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyticsAPI } from '../../api/analytics';
import { eventsAPI } from '../../api/events';
import { useAuth } from '../../hooks/useAuth';

const Dashboard = () => {
    const { user, hasAnyRole } = useAuth();
    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showAllActivities, setShowAllActivities] = useState(false);

    // Calendar State
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newEvent, setNewEvent] = useState({
        title: '',
        type: 'MEETING',
        description: '',
        eventDate: ''
    });

    // Check if user can perform admin actions
    const canAddEmployee = hasAnyRole(['ADMIN', 'HR']);
    const canProcessPayroll = hasAnyRole(['ADMIN', 'HR', 'FINANCE']);
    const canCreateTask = hasAnyRole(['ADMIN', 'HR']);

    useEffect(() => {
        fetchStats();
        fetchEvents();
    }, [currentDate]);

    const fetchStats = async () => {
        try {
            setLoading(true);
            setError(null);
            const isAdmin = hasAnyRole(['ADMIN', 'HR']);
            let data;
            if (isAdmin) {
                data = await analyticsAPI.getDashboardStats();
            } else if (user?.employeeId) {
                data = await analyticsAPI.getEmployeeDashboardStats(user.employeeId);
            } else {
                // Fallback for users without employeeId (e.g. system admins if not linked to employee)
                data = await analyticsAPI.getDashboardStats();
            }
            setDashboardData(data);
        } catch (error) {
            console.error('Failed to fetch dashboard stats:', error);
            setError(error.message || 'Failed to connect to the management service.');
        } finally {
            setLoading(false);
        }
    };

    const fetchEvents = async () => {
        try {
            const start = format(startOfMonth(currentDate), 'yyyy-MM-dd');
            const end = format(endOfMonth(currentDate), 'yyyy-MM-dd');
            const data = await eventsAPI.getAll(start, end);
            setEvents(data);
        } catch (error) {
            console.error('Failed to fetch events:', error);
        }
    };

    const handleAddEvent = async (e) => {
        e.preventDefault();
        try {
            await eventsAPI.create({
                ...newEvent,
                eventDate: newEvent.eventDate || format(selectedDate, 'yyyy-MM-dd')
            });
            setIsModalOpen(false);
            setNewEvent({ title: '', type: 'MEETING', description: '', eventDate: '' });
            fetchEvents(); // Refresh events
        } catch (error) {
            console.error('Failed to create event:', error);
            alert('Failed to create event');
        }
    };

    const handleDeleteEvent = async (id, e) => {
        e.stopPropagation();
        if (window.confirm('Delete this event?')) {
            try {
                await eventsAPI.delete(id);
                fetchEvents();
            } catch (error) {
                console.error('Failed to delete event:', error);
            }
        }
    };

    const onDateClick = (day) => {
        setSelectedDate(day);
    };

    const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
    const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6 max-w-7xl mx-auto text-center py-20 bg-white rounded-2xl shadow-sm mt-8">
                <div className="text-red-500 mb-4 text-4xl">⚠️</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Dashboard Error</h2>
                <p className="text-gray-600 mb-8">{error}</p>
                <button
                    onClick={fetchStats}
                    className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try Again
                </button>
            </div>
        );
    }

    const isAdmin = hasAnyRole(['ADMIN', 'HR']);

    const stats = isAdmin ? [
        {
            title: 'Total Employees',
            value: dashboardData?.totalEmployees || '0',
            change: `${dashboardData?.activeEmployees || 0} active`,
            icon: <Users className="h-6 w-6 text-blue-600" />,
            color: 'bg-blue-50',
            textColor: 'text-blue-700'
        },
        {
            title: 'Attendance Today',
            value: dashboardData?.attendanceRateToday ? `${Math.round(dashboardData.attendanceRateToday)}%` : '0%',
            change: `${dashboardData?.presentToday || 0} present`,
            icon: <Clock className="h-6 w-6 text-green-600" />,
            color: 'bg-green-50',
            textColor: 'text-green-700'
        },
        {
            title: 'Pending Tasks',
            value: dashboardData?.pendingTasks || 0,
            change: `${dashboardData?.overdueTasks || 0} overdue`,
            icon: <TrendingUp className="h-6 w-6 text-purple-600" />,
            color: 'bg-purple-50',
            textColor: 'text-purple-700'
        },
        {
            title: 'Task Completion',
            value: dashboardData?.completionRate ? `${Math.round(dashboardData.completionRate)}%` : '0%',
            change: `${dashboardData?.completedTasks || 0}/${dashboardData?.totalTasks || 0} tasks`,
            icon: <CheckCircle className="h-6 w-6 text-orange-600" />,
            color: 'bg-orange-50',
            textColor: 'text-orange-700'
        }
    ] : [
        {
            title: 'My Attendance',
            value: dashboardData?.todayStatus === 'PRESENT' ? 'Checked In' : (dashboardData?.todayStatus === 'NOT_SET' ? 'Not Set' : dashboardData?.todayStatus || 'NOT_MARKED'),
            change: `${dashboardData?.attendanceRate ? Math.round(dashboardData.attendanceRate) : 0}% attendance rate`,
            icon: <Clock className="h-6 w-6 text-blue-600" />,
            color: 'bg-blue-50',
            textColor: 'text-blue-700'
        },
        {
            title: 'Leave Balance',
            value: dashboardData?.totalLeaveBalance || '0',
            change: 'Available days',
            icon: <DollarSign className="h-6 w-6 text-green-600" />, // Using DollarSign as placeholder for leave/balance
            color: 'bg-green-50',
            textColor: 'text-green-700'
        },
        {
            title: 'My Tasks',
            value: dashboardData?.pendingTasks || 0,
            change: `${dashboardData?.overdueTasks || 0} overdue`,
            icon: <TrendingUp className="h-6 w-6 text-purple-600" />,
            color: 'bg-purple-50',
            textColor: 'text-purple-700'
        },
        {
            title: 'Target Progress',
            value: dashboardData?.completionRate ? `${Math.round(dashboardData.completionRate)}%` : '0%',
            change: `${dashboardData?.completedTasks || 0}/${dashboardData?.totalTasks || 0} finished`,
            icon: <CheckCircle className="h-6 w-6 text-orange-600" />,
            color: 'bg-orange-50',
            textColor: 'text-orange-700'
        }
    ];

    // Data from backend
    const recentActivities = dashboardData?.recentActivities || [];
    const displayedActivities = showAllActivities ? recentActivities : recentActivities.slice(0, 5);

    const getActivityIcon = (type) => {
        switch (type) {
            case 'TASK': return <CheckCircle className="h-5 w-5 text-orange-600" />;
            case 'ATTENDANCE': return <Clock className="h-5 w-5 text-green-600" />;
            case 'PAYROLL': return <DollarSign className="h-5 w-5 text-purple-600" />;
            case 'EMPLOYEE': return <Users className="h-5 w-5 text-blue-600" />;
            default: return <TrendingUp className="h-5 w-5 text-gray-600" />;
        }
    };

    const getActivityColor = (type) => {
        switch (type) {
            case 'TASK': return 'bg-orange-100';
            case 'ATTENDANCE': return 'bg-green-100';
            case 'PAYROLL': return 'bg-purple-100';
            case 'EMPLOYEE': return 'bg-blue-100';
            default: return 'bg-gray-100';
        }
    };

    // Calendar Helper Functions
    const renderHeader = () => {
        const dateFormat = "MMMM yyyy";
        return (
            <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-bold text-gray-800">
                    {format(currentDate, dateFormat)}
                </span>
                <div className="flex space-x-2">
                    <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded-full">
                        <ChevronLeft className="h-5 w-5 text-gray-600" />
                    </button>
                    <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded-full">
                        <ChevronRight className="h-5 w-5 text-gray-600" />
                    </button>
                </div>
            </div>
        );
    };

    const renderDays = () => {
        const dateFormat = "eeee";
        const days = [];
        let startDate = startOfWeek(currentDate);

        for (let i = 0; i < 7; i++) {
            days.push(
                <div className="text-center text-xs font-semibold text-gray-500 py-2" key={i}>
                    {format(new Date(startDate.setDate(startDate.getDate() + i)), dateFormat).substring(0, 3)}
                </div>
            );
        }
        return <div className="grid grid-cols-7 mb-2 border-b border-gray-100">{days}</div>;
    };

    const renderCells = () => {
        const monthStart = startOfMonth(currentDate);
        const monthEnd = endOfMonth(monthStart);
        const startDate = startOfWeek(monthStart);
        const endDate = endOfWeek(monthEnd);

        const dateFormat = "d";
        const rows = [];
        let days = [];
        let day = startDate;
        let formattedDate = "";

        while (day <= endDate) {
            for (let i = 0; i < 7; i++) {
                formattedDate = format(day, dateFormat);
                const cloneDay = new Date(day); // Clone to capture correct date in closure
                const isSelected = isSameDay(day, selectedDate);
                const isTodayDate = isToday(day);

                // Check if day has events
                const dayEvents = events.filter(e => isSameDay(parseISO(e.eventDate), day));
                const hasEvents = dayEvents.length > 0;

                days.push(
                    <div
                        className={`relative h-10 flex items-center justify-center cursor-pointer rounded-lg transition-all duration-200 text-sm
                            ${!isSameMonth(day, monthStart) ? "text-gray-300" : "text-gray-700"}
                            ${isSelected ? "bg-blue-600 text-white shadow-md" : "hover:bg-blue-50"}
                            ${isTodayDate && !isSelected ? "border border-blue-600 font-bold" : ""}
                        `}
                        key={day.toString()}
                        onClick={() => onDateClick(cloneDay)}
                    >
                        <span>{formattedDate}</span>
                        {hasEvents && (
                            <div className={`absolute bottom-1 w-1 h-1 rounded-full ${isSelected ? "bg-white" : "bg-blue-500"}`}></div>
                        )}
                    </div>
                );
                day = new Date(day.setDate(day.getDate() + 1)); // Create new Date object or use addDays
            }
            rows.push(
                <div className="grid grid-cols-7 gap-1" key={day.toString()}>
                    {days}
                </div>
            );
            days = [];
        }
        return <div>{rows}</div>;
    };

    const selectedDayEvents = events.filter(e => isSameDay(parseISO(e.eventDate), selectedDate));

    return (
        <div>
            {/* Header */}
            <div className="mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
                    <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {stats.map((stat, index) => (
                    <div key={index} className="bg-white rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center">
                            <div className={`p-2 rounded-lg ${stat.color.replace('bg-', 'bg-').replace('-50', '-100')}`}>
                                {stat.icon}
                            </div>
                            <div className="ml-4">
                                <p className="text-sm text-gray-600">{stat.title}</p>
                                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts and Tables Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Activities */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold text-gray-800">Recent Activities</h2>
                        <button
                            onClick={() => setShowAllActivities(!showAllActivities)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                            {showAllActivities ? 'Show Less' : 'View All'}
                        </button>
                    </div>
                    <div className="space-y-4">
                        {recentActivities.length > 0 ? (
                            displayedActivities.map((activity, index) => (
                                <div
                                    key={index}
                                    className="flex items-center p-4 hover:bg-gray-50 rounded-lg"
                                >
                                    <div className={`h-10 w-10 rounded-full ${getActivityColor(activity.type)} flex items-center justify-center mr-4`}>
                                        {getActivityIcon(activity.type)}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-800">
                                            {activity.message}
                                        </p>
                                        <p className="text-xs text-gray-600">
                                            {activity.type} • {activity.action}
                                        </p>
                                    </div>
                                    <span className="text-xs text-gray-400">
                                        {activity.createdAt ? new Date(activity.createdAt).toLocaleString() : ''}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <p className="text-gray-500 dark:text-slate-500 text-center py-4">No recent activities.</p>
                        )}
                    </div>
                </div>

                {/* Upcoming Events Calendar */}
                <div className="bg-white rounded-2xl shadow-sm p-6 flex flex-col h-[600px]">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold text-gray-800">Calendar</h2>
                        {hasAnyRole(['ADMIN', 'HR']) && (
                            <button
                                onClick={() => {
                                    setNewEvent(prev => ({ ...prev, eventDate: format(selectedDate, 'yyyy-MM-dd') }));
                                    setIsModalOpen(true);
                                }}
                                className="p-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                            >
                                <Plus className="h-5 w-5" />
                            </button>
                        )}
                    </div>

                    {/* Calendar View */}
                    <div className="mb-6">
                        {renderHeader()}
                        {renderDays()}
                        {renderCells()}
                    </div>

                    {/* Selected Date Events */}
                    <div className="flex-1 overflow-y-auto border-t border-gray-100 pt-4">
                        <h3 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">
                            Events for {format(selectedDate, 'MMM d, yyyy')}
                        </h3>
                        <div className="space-y-3">
                            {selectedDayEvents.length > 0 ? (
                                selectedDayEvents.map((event) => (
                                    <div key={event.id} className="group relative bg-gray-50 p-3 rounded-lg border border-gray-100 hover:border-blue-200 transition-colors">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-gray-800">{event.title}</p>
                                                <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 mt-1 inline-block">
                                                    {event.type}
                                                </span>
                                            </div>
                                            {hasAnyRole(['ADMIN', 'HR']) && (
                                                <button
                                                    onClick={(e) => handleDeleteEvent(event.id, e)}
                                                    className="hidden group-hover:block p-1 text-gray-400 hover:text-red-500"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                        {event.description && (
                                            <p className="text-xs text-gray-500 mt-2 line-clamp-2">{event.description}</p>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-sm text-center text-gray-400 py-4">
                                    No events scheduled.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Helper Modal for Adding Events */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-[10001] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 animate-scale-in">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-gray-800">Add New Event</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <form onSubmit={handleAddEvent}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                                    <input
                                        type="text"
                                        required
                                        value={newEvent.title}
                                        onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Event title"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                                        <select
                                            value={newEvent.type}
                                            onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option value="MEETING">Meeting</option>
                                            <option value="DEADLINE">Deadline</option>
                                            <option value="EVENT">Event</option>
                                            <option value="HOLIDAY">Holiday</option>
                                            <option value="BIRTHDAY">Birthday</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                        <input
                                            type="date"
                                            required
                                            value={newEvent.eventDate}
                                            onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea
                                        rows="3"
                                        value={newEvent.description}
                                        onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="Optional details..."
                                    ></textarea>
                                </div>
                            </div>
                            <div className="mt-6 flex justify-end space-x-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                                >
                                    Add Event
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Quick Actions */}
            <div className="mt-8 bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-semibold text-gray-800 mb-6">Quick Actions</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Add Employee - Only for ADMIN/HR */}
                    {canAddEmployee && (
                        <button
                            onClick={() => navigate('/employees/new')}
                            className="bg-white hover:bg-gray-50 rounded-2xl p-4 shadow-sm transition-all duration-200 hover:shadow-md border border-transparent"
                        >
                            <div className="flex flex-col items-center">
                                <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
                                    <Users className="h-6 w-6 text-blue-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Add Employee</span>
                            </div>
                        </button>
                    )}

                    {/* Mark Attendance - Available to all */}
                    <button
                        onClick={() => navigate('/attendance/check-in-out')}
                        className="bg-white hover:bg-gray-50 rounded-2xl p-4 shadow-sm transition-all duration-200 hover:shadow-md border border-transparent"
                    >
                        <div className="flex flex-col items-center">
                            <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-3">
                                <Clock className="h-6 w-6 text-green-600" />
                            </div>
                            <span className="text-sm font-medium text-gray-700">Mark Attendance</span>
                        </div>
                    </button>

                    {/* Process Payroll - Only for ADMIN/HR/FINANCE */}
                    {canProcessPayroll && (
                        <button
                            onClick={() => navigate('/payroll')}
                            className="bg-white hover:bg-gray-50 rounded-2xl p-4 shadow-sm transition-all duration-200 hover:shadow-md border border-transparent"
                        >
                            <div className="flex flex-col items-center">
                                <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                                    <DollarSign className="h-6 w-6 text-purple-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Process Payroll</span>
                            </div>
                        </button>
                    )}

                    {/* Create Task - Only for ADMIN/HR */}
                    {canCreateTask && (
                        <button
                            onClick={() => navigate('/tasks/new')}
                            className="bg-white hover:bg-gray-50 rounded-2xl p-4 shadow-sm transition-all duration-200 hover:shadow-md border border-transparent"
                        >
                            <div className="flex flex-col items-center">
                                <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
                                    <CheckCircle className="h-6 w-6 text-orange-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Create Task</span>
                            </div>
                        </button>
                    )}

                    {/* Apply Leave - For Employees */}
                    {!isAdmin && (
                        <button
                            onClick={() => navigate('/attendance/leave/new')}
                            className="bg-white hover:bg-gray-50 rounded-2xl p-4 shadow-sm transition-all duration-200 hover:shadow-md border border-transparent"
                        >
                            <div className="flex flex-col items-center">
                                <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-3">
                                    <Plus className="h-6 w-6 text-purple-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">Apply Leave</span>
                            </div>
                        </button>
                    )}

                    {/* My Performance - For Employees */}
                    {!isAdmin && (
                        <button
                            onClick={() => navigate('/performance')}
                            className="bg-white hover:bg-gray-50 rounded-2xl p-4 shadow-sm transition-all duration-200 hover:shadow-md border border-transparent"
                        >
                            <div className="flex flex-col items-center">
                                <div className="h-12 w-12 bg-orange-100 rounded-lg flex items-center justify-center mb-3">
                                    <TrendingUp className="h-6 w-6 text-orange-600" />
                                </div>
                                <span className="text-sm font-medium text-gray-700">My Performance</span>
                            </div>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;