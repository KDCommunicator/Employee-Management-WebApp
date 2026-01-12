import { Bell, Check, CheckCircle, Clock, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { notificationAPI } from '../api/notification';
import { useAuth } from '../hooks/useAuth';

const Notifications = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, unread, read
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const data = await notificationAPI.getAll();
            setNotifications(data);
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
            console.error('Error details:', error.response?.data);
            console.error('Error status:', error.response?.status);
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await notificationAPI.markAsRead(id);
            // Update local state
            setNotifications(prev => prev.map(n =>
                n.id === id ? { ...n, isRead: true } : n
            ));
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            console.error('Failed to mark all as read:', error);
        }
    };

    const handleDeleteNotification = async (id) => {
        try {
            await notificationAPI.deleteNotification(id);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (error) {
            console.error('Failed to delete notification:', error);
        }
    };

    const handleNotificationClick = (notification) => {
        // Mark as read if unread
        if (!notification.isRead) {
            handleMarkAsRead(notification.id);
        }
        // Navigate to link if available
        if (notification.link) {
            navigate(notification.link);
        }
    };

    const filteredNotifications = notifications.filter(notification => {
        const matchesFilter =
            filter === 'all' ? true :
                filter === 'unread' ? !notification.isRead :
                    notification.isRead;

        const matchesSearch =
            notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            notification.message.toLowerCase().includes(searchTerm.toLowerCase());

        return matchesFilter && matchesSearch;
    });

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    return (
        <div className="p-6 max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                        <Bell className="h-6 w-6 text-blue-600" />
                        Notifications
                        {unreadCount > 0 && (
                            <span className="bg-blue-100 text-blue-600 text-sm font-medium px-2.5 py-0.5 rounded-full">
                                {unreadCount} New
                            </span>
                        )}
                    </h1>
                    <p className="text-gray-600 mt-1">
                        Stay updated with your latest alerts and activities
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                        <button
                            onClick={handleMarkAllAsRead}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                            <CheckCircle className="h-4 w-4" />
                            Mark all as read
                        </button>
                    )}
                </div>
            </div>

            {/* Filters and Search */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-2 flex-1">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search notifications..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 hover:border-blue-400 transition-colors text-gray-800"
                        />
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={() => setFilter('all')}
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${filter === 'all'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setFilter('unread')}
                        className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${filter === 'unread'
                            ? 'bg-blue-600 text-white shadow-md'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        Unread
                    </button>
                </div>
            </div>

            {/* Notifications List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="flex justify-center p-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                ) : filteredNotifications.length > 0 ? (
                    filteredNotifications.map((notification) => (
                        <div
                            key={notification.id}
                            className={`group relative flex gap-4 p-5 rounded-2xl border transition-all duration-200 ${notification.isRead
                                ? 'bg-white border-gray-100'
                                : 'bg-blue-50 border-blue-100 shadow-sm'
                                } hover:shadow-md ${notification.link ? 'cursor-pointer' : ''}`}
                            onClick={() => handleNotificationClick(notification)}
                        >
                            <div className={`flex-shrink-0 mt-1 ${notification.type === 'success' ? 'text-green-500' :
                                notification.type === 'warning' ? 'text-yellow-500' :
                                    notification.type === 'error' ? 'text-red-500' :
                                        'text-blue-500'
                                }`}>
                                <div className={`h-10 w-10 rounded-full flex items-center justify-center ${notification.isRead
                                    ? 'bg-gray-100'
                                    : 'bg-white shadow-sm'
                                    }`}>
                                    <Bell className="h-5 w-5" />
                                </div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className={`text-base font-semibold ${notification.isRead
                                        ? 'text-gray-800'
                                        : 'text-blue-700'
                                        }`}>
                                        {notification.title}
                                    </h3>
                                    <span className="flex items-center text-xs text-gray-500 whitespace-nowrap ml-2">
                                        <Clock className="h-3 w-3 mr-1" />
                                        {formatDate(notification.createdAt)}
                                    </span>
                                </div>
                                <p className={`text-sm leading-relaxed ${notification.isRead
                                    ? 'text-gray-600'
                                    : 'text-gray-800'
                                    }`}>
                                    {notification.message}
                                </p>
                            </div>

                            {/* Action buttons */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                {!notification.isRead && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleMarkAsRead(notification.id);
                                        }}
                                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition-colors"
                                        title="Mark as read"
                                    >
                                        <Check className="h-4 w-4" />
                                    </button>
                                )}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteNotification(notification.id);
                                    }}
                                    className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                                    title="Delete notification"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
                        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 mb-4">
                            <Bell className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-800 mb-1">
                            No notifications found
                        </h3>
                        <p className="text-gray-600 max-w-sm mx-auto">
                            {filter !== 'all' || searchTerm
                                ? "Try adjusting your filters or search terms."
                                : "You're all caught up! Check back later for new updates."}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
