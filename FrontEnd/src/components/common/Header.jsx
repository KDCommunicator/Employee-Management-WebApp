import {
    Bell,
    Building,
    ChevronDown,
    LogOut,
    Moon,
    Settings,
    Sun,
    User
} from 'lucide-react';
import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { analyticsAPI } from '../../api/analytics';
import { notificationAPI } from '../../api/notification';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import './Header.css';

const Header = ({ onToggleSidebar, sidebarCollapsed }) => { // ADD sidebarCollapsed prop
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    // Use prop or context for sidebar toggle
    const { toggleSidebar: themeToggleSidebar } = useTheme();
    const handleToggleSidebar = onToggleSidebar || themeToggleSidebar;

    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState([]);

    // State for header stats from API
    const [headerStats, setHeaderStats] = useState({
        totalEmployees: 0,
        attendanceRate: 0,
        pendingTasks: 0
    });

    const userMenuRef = useRef(null);
    const notificationsRef = useRef(null);

    // Fetch dashboard stats for header
    useEffect(() => {
        const fetchHeaderStats = async () => {
            try {
                const data = await analyticsAPI.getDashboardStats();
                setHeaderStats({
                    totalEmployees: data.totalEmployees || 0,
                    attendanceRate: Math.round(data.attendanceRateToday || 0),
                    pendingTasks: (data.totalTasks || 0) - (data.completedTasks || 0)
                });
            } catch (error) {
                console.error('Failed to fetch header stats:', error);
            }
        };

        const fetchNotifications = async () => {
            try {
                const data = await notificationAPI.getAll();
                setNotifications(data);
            } catch (error) {
                console.error('Failed to fetch notifications:', error);
            }
        };

        fetchHeaderStats();
        fetchNotifications();
    }, []);

    // Click outside handlers
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
                setShowUserMenu(false);
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    // Mock notifications removed
    const unreadNotifications = notifications.filter(n => !n.isRead).length;

    const handleNotificationClick = async (notification) => {
        try {
            // Mark as read if unread
            if (!notification.isRead) {
                await notificationAPI.markAsRead(notification.id);
                setNotifications(prev => prev.map(n =>
                    n.id === notification.id ? { ...n, isRead: true } : n
                ));
            }

            // Close dropdown
            setShowNotifications(false);

            // Navigate to link if available
            if (notification.link) {
                navigate(notification.link);
            }
        } catch (error) {
            console.error('Failed to handle notification click:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
        }
    };

    return (
        <header
            className="header-container"
            style={{
                left: sidebarCollapsed ? '70px' : '280px',
                width: sidebarCollapsed ? 'calc(100% - 70px)' : 'calc(100% - 280px)',
                transition: 'left 0.3s ease, width 0.3s ease'
            }}
        >
            <div className="header-content">
                <div className="header-left">
                    <Link to="/dashboard" className="flex items-center gap-3 no-underline">
                        <div className="h-10 w-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-600/20">
                            <Building className="h-6 w-6 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-xl font-bold text-gray-500 dark:text-gray-400 leading-none tracking-tight">EmployeeHUB</h1>
                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">Management System</p>
                        </div>
                    </Link>
                </div>

                {/* Centered Area (Empty) */}
                <div className="header-center"></div>

                {/* Right Actions */}
                <div className="header-right">
                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="action-btn"
                        aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    >
                        {theme === 'dark' ? (
                            <Sun className="h-5 w-5" />
                        ) : (
                            <Moon className="h-5 w-5" />
                        )}
                    </button>


                    {/* Notifications */}
                    <div className="relative" ref={notificationsRef}>
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            className="action-btn relative"
                            aria-label="Notifications"
                        >
                            <Bell className="h-5 w-5" />
                            {unreadNotifications > 0 && (
                                <span className="notification-badge"></span>
                            )}
                        </button>

                        {showNotifications && (
                            <div className="dropdown-menu notifications-dropdown">
                                <div className="dropdown-header">
                                    <h3 className="dropdown-title">Notifications</h3>
                                    {unreadNotifications > 0 && (
                                        <button
                                            onClick={markAllAsRead}
                                            className="mark-all-read-btn"
                                        >
                                            Mark all as read
                                        </button>
                                    )}
                                </div>

                                <div className="dropdown-content">
                                    {notifications.length > 0 ? (
                                        notifications.slice(0, 5).map((notification) => (
                                            <div
                                                key={notification.id}
                                                className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
                                                onClick={() => handleNotificationClick(notification)}
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <div className="notification-indicator">
                                                    {!notification.isRead && (
                                                        <div className="unread-indicator"></div>
                                                    )}
                                                </div>
                                                <div className="notification-details">
                                                    <h4 className="notification-title">{notification.title}</h4>
                                                    <p className="notification-message">{notification.message}</p>
                                                    <p className="notification-time">
                                                        {new Date(notification.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="empty-notifications">
                                            <p className="text-gray-500">No notifications</p>
                                        </div>
                                    )}
                                </div>

                                <div className="dropdown-footer">
                                    <Link
                                        to="/notifications"
                                        className="view-all-link"
                                        onClick={() => setShowNotifications(false)}
                                    >
                                        View all notifications
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* User Menu */}
                    <div className="relative" ref={userMenuRef}>
                        <button
                            onClick={() => setShowUserMenu(!showUserMenu)}
                            className="user-menu-btn"
                            aria-label="User menu"
                        >
                            <div className="user-avatar">
                                {user?.avatar ? (
                                    <img src={user.avatar} alt={user.firstName} className="avatar-image" />
                                ) : (
                                    <User className="avatar-icon" />
                                )}
                            </div>
                            <div className="user-info hidden md:block">
                                <p className="user-name">
                                    {user?.firstName || 'User'} {user?.lastName || ''}
                                </p>
                                <p className="user-role">{user?.role === 'ADMIN' ? 'Admin' : (user?.position || 'Employee')}</p>
                            </div>
                            <ChevronDown className="chevron-icon" />
                        </button>

                        {showUserMenu && (
                            <div className="dropdown-menu user-dropdown">
                                <div className="dropdown-header user-profile-header">
                                    <div className="user-profile-avatar">
                                        {user?.avatar ? (
                                            <img src={user.avatar} alt={user.firstName} className="profile-avatar-image" />
                                        ) : (
                                            <User className="profile-avatar-icon" />
                                        )}
                                    </div>
                                    <div className="user-profile-details">
                                        <h4 className="profile-name">
                                            {user?.firstName} {user?.lastName}
                                        </h4>
                                        <p className="profile-email">{user?.email}</p>
                                        <p className="profile-department">
                                            {user?.department} • {user?.role === 'ADMIN' ? 'Admin' : (user?.position || 'Employee')}
                                        </p>
                                    </div>
                                </div>

                                <div className="dropdown-content">
                                    <Link
                                        to="/profile"
                                        className="dropdown-item"
                                        onClick={() => setShowUserMenu(false)}
                                    >
                                        <User className="dropdown-item-icon" />
                                        <span>My Profile</span>
                                    </Link>
                                    <Link
                                        to="/settings"
                                        className="dropdown-item"
                                        onClick={() => setShowUserMenu(false)}
                                    >
                                        <Settings className="dropdown-item-icon" />
                                        <span>Settings</span>
                                    </Link>
                                </div>

                                <div className="dropdown-footer">
                                    <button
                                        onClick={handleLogout}
                                        className="logout-btn"
                                    >
                                        <LogOut className="logout-icon" />
                                        <span>Sign Out</span>
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Stats Bar */}
            <div className="stats-bar">
                <div className="stats-content">
                    {user?.role === 'ADMIN' && (
                        <div className="stats-items">
                            <span className="stat-item">
                                <span className="stat-value">{headerStats.totalEmployees}</span> Total Employees
                            </span>
                            <span className="stat-item">
                                <span className="stat-value">{headerStats.attendanceRate}%</span> Attendance Today
                            </span>
                            <span className="stat-item">
                                <span className="stat-value">{headerStats.pendingTasks}</span> Pending Tasks
                            </span>
                        </div>
                    )}
                    <div className="current-date">
                        {new Date().toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </div>
                </div>
            </div>
        </header>
    );
};

Header.propTypes = {
    onToggleSidebar: PropTypes.func,
    sidebarCollapsed: PropTypes.bool // ADD this prop type
};

export default Header;