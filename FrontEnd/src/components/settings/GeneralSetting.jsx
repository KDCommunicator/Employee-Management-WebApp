import { AlertTriangle, Bell, Check, Database, Globe, Loader, Settings as SettingsIcon, Shield } from 'lucide-react';
import { useEffect, useState } from 'react';
import { authAPI } from '../../api/auth';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';

const GeneralSettings = () => {
    const { user, checkAuth } = useAuth();
    const { theme, sidebarTheme, setTheme, setSidebarTheme } = useTheme();
    const [activeTab, setActiveTab] = useState('notifications');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    // State for different sections
    const [notifications, setNotifications] = useState({
        emailNotifications: true,
        pushNotifications: true,
        taskAssignments: true,
        attendanceAlerts: true,
        payrollUpdates: true,
        performanceReviews: true
    });

    const [security, setSecurity] = useState({
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
    });

    // Rename language to uiLanguage to avoid naming conflict
    const [preferences, setPreferences] = useState({
        theme: theme,
        sidebarTheme: sidebarTheme,
        // uiLanguage removed as per request
        timeZone: 'UTC-05:00 Eastern Time',
        dateFormat: 'MM/DD/YYYY'
    });

    const [system, setSystem] = useState({
        dataRetention: '1 Year',
        autoBackup: 'Weekly'
    });

    // Load initial preferences from user profile if available
    useEffect(() => {
        if (user && user.preferences) {
            if (user.preferences.notifications) setNotifications(user.preferences.notifications);

            if (user.preferences.preferences) {
                const dbPrefs = user.preferences.preferences;
                setPreferences(prev => ({
                    ...prev,
                    ...dbPrefs,
                    // Ensure we don't lose the theme if it's missing in DB (fallback to current context)
                    theme: dbPrefs.theme || prev.theme,
                    sidebarTheme: dbPrefs.sidebarTheme || prev.sidebarTheme
                }));
            }
            if (user.preferences.system) setSystem(user.preferences.system);
        }
    }, [user, setTheme, setSidebarTheme]);

    const tabs = [
        { id: 'notifications', label: 'Notifications', icon: <Bell className="h-5 w-5" /> },
        { id: 'security', label: 'Security', icon: <Shield className="h-5 w-5" /> },
        { id: 'preferences', label: 'Preferences', icon: <SettingsIcon className="h-5 w-5" /> },
        ...(user?.role === 'ADMIN' ? [{ id: 'system', label: 'System', icon: <Database className="h-5 w-5" /> }] : []),
    ];

    const showMessage = (type, message) => {
        if (type === 'success') {
            setSuccessMessage(message);
            setErrorMessage('');
            setTimeout(() => setSuccessMessage(''), 3000);
        } else {
            setErrorMessage(message);
            setSuccessMessage('');
            setTimeout(() => setErrorMessage(''), 5000);
        }
    };

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
        setPreferences(prev => ({ ...prev, theme: newTheme }));
    };

    const handleSidebarThemeChange = (newTheme) => {
        setSidebarTheme(newTheme);
        setPreferences(prev => ({ ...prev, sidebarTheme: newTheme }));
    };

    const handleSave = async (section) => {
        setLoading(true);
        try {
            if (section === 'security') {
                if (security.newPassword !== security.confirmNewPassword) {
                    throw new Error("New passwords do not match");
                }
                if (security.newPassword.length < 6) {
                    throw new Error("Password must be at least 6 characters");
                }

                await authAPI.changePassword({
                    currentPassword: security.currentPassword,
                    newPassword: security.newPassword
                });

                setSecurity({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
                showMessage('success', 'Password changed successfully');
            } else {
                // Prepare the complete preferences object
                const updatedPreferences = {
                    notifications,
                    preferences,
                    system
                };

                await authAPI.updatePreferences(updatedPreferences);

                // Refresh local user data to ensure sync
                await checkAuth();

                showMessage('success', 'Settings saved successfully');
            }
        } catch (error) {
            console.error('Error saving settings:', error);
            showMessage('error', error.response?.data?.message || error.message || 'Failed to save settings');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">General Settings</h1>
                <p className="text-gray-600 mt-1">Manage your account and application preferences</p>
            </div>

            {successMessage && (
                <div className="mb-4 p-4 bg-green-50 text-green-700 rounded-lg flex items-center">
                    <Check className="h-5 w-5 mr-2" />
                    {successMessage}
                </div>
            )}

            {errorMessage && (
                <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    {errorMessage}
                </div>
            )}

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar */}
                <div className="lg:w-64">
                    <div className="bg-white rounded-2xl shadow-sm p-4">
                        <nav className="space-y-1">
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center px-4 py-3 rounded-lg transition-colors duration-200 ${activeTab === tab.id
                                        ? 'bg-blue-50 text-blue-600'
                                        : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                                        }`}
                                >
                                    <span className={`mr-3 ${activeTab === tab.id ? 'text-blue-600' : 'text-gray-400'}`}>
                                        {tab.icon}
                                    </span>
                                    <span className="font-medium">{tab.label}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1">
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        {activeTab === 'notifications' && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-800 mb-6">Notification Preferences</h2>
                                <div className="space-y-4">
                                    {[
                                        { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive email updates for important activities' },
                                        { key: 'pushNotifications', label: 'Push Notifications', description: 'Get instant notifications in your browser' },
                                        { key: 'taskAssignments', label: 'Task Assignments', description: 'Notify when new tasks are assigned to you' },
                                        { key: 'attendanceAlerts', label: 'Attendance Alerts', description: 'Get alerts for attendance-related updates' },
                                        { key: 'payrollUpdates', label: 'Payroll Updates', description: 'Receive notifications about payroll processing' },
                                        { key: 'performanceReviews', label: 'Performance Reviews', description: 'Get notified about performance reviews' },
                                    ].map((item) => (
                                        <div key={item.key} className="flex items-center justify-between py-4 border-b last:border-0">
                                            <div>
                                                <div className="font-medium text-gray-800">{item.label}</div>
                                                <div className="text-sm text-gray-600">{item.description}</div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="sr-only peer"
                                                    checked={notifications[item.key] || false}
                                                    onChange={(e) => setNotifications({ ...notifications, [item.key]: e.target.checked })}
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>
                                    ))}
                                    <div className="flex justify-end pt-4">
                                        <button
                                            onClick={() => handleSave('notifications')}
                                            disabled={loading}
                                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center disabled:opacity-50"
                                        >
                                            {loading && <Loader className="h-4 w-4 mr-2 animate-spin" />}
                                            Save Changes
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'security' && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-800 mb-6">Security Settings</h2>
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Current Password
                                        </label>
                                        <input
                                            type="password"
                                            value={security.currentPassword}
                                            onChange={(e) => setSecurity({ ...security, currentPassword: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter current password"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={security.newPassword}
                                            onChange={(e) => setSecurity({ ...security, newPassword: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Enter new password"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Confirm New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={security.confirmNewPassword}
                                            onChange={(e) => setSecurity({ ...security, confirmNewPassword: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="Confirm new password"
                                        />
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            onClick={() => handleSave('security')}
                                            disabled={loading || !security.currentPassword || !security.newPassword}
                                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center disabled:opacity-50"
                                        >
                                            {loading && <Loader className="h-4 w-4 mr-2 animate-spin" />}
                                            Update Password
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'preferences' && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-800 mb-6">Application Preferences</h2>
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* App Theme */}
                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <label className="block text-sm font-medium text-gray-800 mb-2">
                                                Application Theme
                                            </label>
                                            <p className="text-xs text-gray-500 mb-3">
                                                Control the overall look of the application.
                                            </p>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleThemeChange('light')}
                                                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${preferences.theme === 'light'
                                                        ? 'bg-white text-blue-600 shadow-sm ring-2 ring-blue-500'
                                                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                                        }`}
                                                >
                                                    Light
                                                </button>
                                                <button
                                                    onClick={() => handleThemeChange('dark')}
                                                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${preferences.theme === 'dark'
                                                        ? 'bg-gray-800 text-white shadow-sm ring-2 ring-blue-500'
                                                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                                        }`}
                                                >
                                                    Dark
                                                </button>
                                            </div>
                                        </div>

                                        {/* Sidebar Theme */}
                                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                            <label className="block text-sm font-medium text-gray-800 mb-2">
                                                Sidebar Theme
                                            </label>
                                            <p className="text-xs text-gray-500 mb-3">
                                                Customize the navigation sidebar independently.
                                            </p>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleSidebarThemeChange('light')}
                                                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${preferences.sidebarTheme === 'light'
                                                        ? 'bg-white text-blue-600 shadow-sm ring-2 ring-blue-500'
                                                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                                        }`}
                                                >
                                                    Light
                                                </button>
                                                <button
                                                    onClick={() => handleSidebarThemeChange('dark')}
                                                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all ${preferences.sidebarTheme === 'dark'
                                                        ? 'bg-gray-900 text-white shadow-sm ring-2 ring-blue-500' // Dark Blue preview
                                                        : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                                        }`}
                                                >
                                                    Dark Blue
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Time Zone
                                        </label>
                                        <select
                                            value={preferences.timeZone}
                                            onChange={(e) => setPreferences({ ...preferences, timeZone: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option>UTC-05:00 Eastern Time</option>
                                            <option>UTC-06:00 Central Time</option>
                                            <option>UTC-07:00 Mountain Time</option>
                                            <option>UTC-08:00 Pacific Time</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Date Format
                                        </label>
                                        <select
                                            value={preferences.dateFormat}
                                            onChange={(e) => setPreferences({ ...preferences, dateFormat: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        >
                                            <option>MM/DD/YYYY</option>
                                            <option>DD/MM/YYYY</option>
                                            <option>YYYY-MM-DD</option>
                                        </select>
                                    </div>
                                    <div className="flex justify-end">
                                        <button
                                            onClick={() => handleSave('preferences')}
                                            disabled={loading}
                                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center disabled:opacity-50"
                                        >
                                            {loading && <Loader className="h-4 w-4 mr-2 animate-spin" />}
                                            Save Preferences
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'system' && (
                            <div>
                                <h2 className="text-xl font-semibold text-gray-800 mb-6">System Settings</h2>
                                <div className="space-y-6">
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                        <div className="flex items-center">
                                            <Globe className="h-5 w-5 text-yellow-600 mr-2" />
                                            <span className="font-medium text-yellow-800">System Maintenance</span>
                                        </div>
                                        <p className="text-sm text-yellow-700 mt-2">
                                            System maintenance is scheduled for Sunday, 2:00 AM - 4:00 AM.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Data Retention Period
                                            </label>
                                            <select
                                                value={system.dataRetention}
                                                onChange={(e) => setSystem({ ...system, dataRetention: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            >
                                                <option>6 Months</option>
                                                <option>1 Year</option>
                                                <option>2 Years</option>
                                                <option>5 Years</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Auto-backup Frequency
                                            </label>
                                            <select
                                                value={system.autoBackup}
                                                onChange={(e) => setSystem({ ...system, autoBackup: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            >
                                                <option>Daily</option>
                                                <option>Weekly</option>
                                                <option>Monthly</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex justify-end">
                                        <button className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 mr-3">
                                            Clear Cache
                                        </button>
                                        <button
                                            onClick={() => handleSave('system')}
                                            disabled={loading}
                                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center disabled:opacity-50"
                                        >
                                            {loading && <Loader className="h-4 w-4 mr-2 animate-spin" />}
                                            Save System Settings
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
};

export default GeneralSettings;