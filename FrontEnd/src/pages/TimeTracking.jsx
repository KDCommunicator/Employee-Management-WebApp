import { Calendar, Clock, Edit, Filter, Pause, Play, Trash2, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { employeesAPI } from '../api/employees';
import { projectAPI } from '../api/projects';
import { tasksAPI } from '../api/tasks';
import { timetrackingAPI } from '../api/timetracking';
import LoadingSpinner from '../components/common/LoadingSpinner';
import DataTable from '../components/shared/DataTable';
import { useAuth } from '../contexts/AuthContext';

const TimeTrackingPage = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'MANAGER' || user?.role === 'HR';
    const [timeEntries, setTimeEntries] = useState([]);
    const [projects, setProjects] = useState([]);
    const [userTasks, setUserTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTimer, setActiveTimer] = useState(null);
    const [pausedTimer, setPausedTimer] = useState(null);
    const [timerSelection, setTimerSelection] = useState({
        projectId: 'none',
        taskId: 'none',
        description: ''
    });
    const [currentTime, setCurrentTime] = useState(new Date());
    const [filters, setFilters] = useState({
        project: 'all',
        employee: isAdmin ? 'all' : user?.employeeId,
        dateRange: 'today',
        status: 'all'
    });

    const LOCAL_STORAGE_KEY = 'employeehub_timer_state';

    useEffect(() => {
        // Load timer state from local storage on mount
        const savedTimer = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedTimer) {
            const parsed = JSON.parse(savedTimer);
            if (parsed.status === 'RUNNING') {
                setActiveTimer({
                    projectId: parsed.projectId,
                    taskId: parsed.taskId,
                    task: parsed.task,
                    startTime: parsed.startTime,
                    isRunning: true,
                    previousDuration: parsed.accumulatedDuration || 0
                });
                setPausedTimer(null);
            } else if (parsed.status === 'PAUSED') {
                setPausedTimer({
                    projectId: parsed.projectId,
                    taskId: parsed.taskId,
                    task: parsed.task,
                    durationMs: parsed.accumulatedDuration || 0
                });
                setActiveTimer(null);
            }
        }
    }, []);

    useEffect(() => {
        let interval;
        if (activeTimer && activeTimer.isRunning) {
            interval = setInterval(() => {
                setCurrentTime(new Date());
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [activeTimer]);

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const promises = [
                isAdmin ? timetrackingAPI.getAll() : timetrackingAPI.getEmployeeEntries(user?.employeeId),
                projectAPI.getAll()
            ];

            if (isAdmin) {
                promises.push(employeesAPI.getAll());
            }

            if (user?.employeeId) {
                promises.push(tasksAPI.getByEmployee(user.employeeId));
            }

            const [entries, projectsData, employeesData, tasksData] = await Promise.all(promises);

            setTimeEntries(entries || []);
            setProjects(projectsData || []);
            if (employeesData) setEmployees(employeesData);
            if (tasksData) setUserTasks(tasksData);
        } catch (error) {
            console.error('Error fetching time tracking data:', error);
        } finally {
            setLoading(false);
        }
    };

    const saveTimerState = (state) => {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    };

    const clearTimerState = () => {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
    };

    const startTimer = async () => {
        if (!user?.employeeId) return;

        const description = timerSelection.taskId !== 'none'
            ? userTasks.find(t => t.id === timerSelection.taskId)?.title
            : timerSelection.description;

        if (!description) {
            alert('Please select a task or enter a description.');
            return;
        }

        const now = new Date();
        const newState = {
            projectId: timerSelection.projectId === 'none' ? null : timerSelection.projectId,
            taskId: timerSelection.taskId === 'none' ? null : timerSelection.taskId,
            task: description,
            startTime: now.toISOString(),
            status: 'RUNNING',
            accumulatedDuration: 0,
            employeeId: user.employeeId
        };

        saveTimerState(newState);

        setActiveTimer({
            projectId: newState.projectId,
            taskId: newState.taskId,
            task: description,
            startTime: now.toISOString(),
            isRunning: true,
            previousDuration: 0
        });
        setPausedTimer(null);
    };

    const pauseTimer = () => {
        if (!activeTimer) return;

        const now = new Date();
        const start = new Date(activeTimer.startTime);
        let currentSessionDuration = now - start;
        if (currentSessionDuration < 0) currentSessionDuration = 0;

        const totalDuration = (activeTimer.previousDuration || 0) + currentSessionDuration;

        const newState = {
            projectId: activeTimer.projectId,
            taskId: activeTimer.taskId,
            task: activeTimer.task,
            status: 'PAUSED',
            accumulatedDuration: totalDuration,
            employeeId: user.employeeId
        };

        saveTimerState(newState);

        setPausedTimer({
            projectId: activeTimer.projectId,
            taskId: activeTimer.taskId,
            task: activeTimer.task,
            durationMs: totalDuration,
            label: "Break"
        });
        setActiveTimer(null);
    };

    const resumeTimer = () => {
        if (!pausedTimer) return;

        const now = new Date();
        const newState = {
            projectId: pausedTimer.projectId,
            taskId: pausedTimer.taskId,
            task: pausedTimer.task,
            startTime: now.toISOString(),
            status: 'RUNNING',
            accumulatedDuration: pausedTimer.durationMs,
            employeeId: user.employeeId
        };

        saveTimerState(newState);

        setActiveTimer({
            projectId: pausedTimer.projectId,
            taskId: pausedTimer.taskId,
            task: pausedTimer.task,
            startTime: now.toISOString(),
            isRunning: true,
            previousDuration: pausedTimer.durationMs
        });
        setPausedTimer(null);
    };

    const stopTimer = async () => {
        if (!activeTimer) return;

        try {
            const now = new Date();
            const start = new Date(activeTimer.startTime);
            let currentSessionDuration = now - start;
            if (currentSessionDuration < 0) currentSessionDuration = 0;

            const totalDurationMs = (activeTimer.previousDuration || 0) + currentSessionDuration;
            const totalMinutes = Math.round(totalDurationMs / 60000);

            // Format HH:mm:ss for total duration
            // Note: The backend likely calculates durationMinutes from startTime/endTime
            // But since we are accumulating multiple sessions, we should send a synthesized start/end or just trust totalAmount/durationMinutes if the backend supports it.
            // Looking at the create model, it takes date, startTime (LocalTime), endTime (LocalTime).
            // To represent the total duration accurately in the DB as one block:
            // We can set startTime = now - totalDuration, endTime = now.

            const syntheticStartTime = new Date(now.getTime() - totalDurationMs);

            const newEntry = {
                employeeId: user.employeeId,
                projectId: activeTimer.projectId,
                taskId: activeTimer.taskId, // Include taskId if available
                description: activeTimer.task,
                date: now.toISOString().split('T')[0],
                startTime: syntheticStartTime.toTimeString().split(' ')[0],
                endTime: now.toTimeString().split(' ')[0],
                status: 'COMPLETED',
                billable: true,
                durationMinutes: totalMinutes // Optional, if backend uses it directly
            };

            await timetrackingAPI.create(newEntry);

            clearTimerState();
            setActiveTimer(null);
            setPausedTimer(null);
            fetchData();
        } catch (error) {
            console.error('Failed to stop timer:', error);
            alert('Failed to stop timer. Please try again.');
        }
    };
    const calculateTotalHours = (entries) => {
        return entries.reduce((total, entry) => total + (entry.durationMinutes || 0), 0) / 60;
    };

    const getEmployeeName = (employeeId) => {
        const emp = employees.find(e => e.employeeId === employeeId);
        return emp ? `${emp.firstName} ${emp.lastName}` : employeeId;
    };
    const formatDuration = (minutes) => {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return `${hours}h ${mins} m`;
    };

    const getWeeklySummaryData = () => {
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const summary = [0, 0, 0, 0, 0, 0, 0];

        const now = new Date();
        const currentDay = now.getDay(); // 0 is Sunday
        const diff = now.getDate() - currentDay; // Adjust when day is Sunday

        const startOfWeek = new Date(now.setDate(diff));
        startOfWeek.setHours(0, 0, 0, 0);

        console.log('Weekly Summary Debug:', {
            startOfWeek: startOfWeek.toISOString(),
            entriesCount: timeEntries.length
        });

        filteredEntries.forEach(entry => {
            const entryDate = new Date(entry.date);
            // Fix timezone offset issue by explicitly setting to hours 0 if it's YYYY-MM-DD
            // But entry.date is likely YYYY-MM-DD string.
            // If we treat it as local, new Date('2026-01-12') might be parsed as UTC 
            // and converted to local, which could be previous day.

            // Safer comparison: compare strings or use consistent date parsing
            const entryDateStr = entry.date; // YYYY-MM-DD

            // Check if entry date is on or after start of week (YYYY-MM-DD comparison)
            const startOfWeekStr = startOfWeek.toISOString().split('T')[0];

            if (entryDateStr >= startOfWeekStr) {
                const dayIndex = new Date(entry.date).getDay();
                // Note: new Date('2026-01-12').getDay() might be different depending on timezone
                // Better to construct date safely
                const [y, m, d] = entry.date.split('-').map(Number);
                const localEntryDate = new Date(y, m - 1, d);

                summary[localEntryDate.getDay()] += (entry.durationMinutes || 0) / 60;
                console.log(`Added entry ${entry.id}: `, { date: entry.date, minutes: entry.durationMinutes });
            }
        });

        // Reorder to Mon-Sun
        return [1, 2, 3, 4, 5, 6, 0].map(idx => ({
            day: days[idx],
            hours: summary[idx]
        }));
    };

    const filteredEntries = timeEntries.filter(entry => {
        if (filters.project !== 'all' && entry.projectId !== filters.project) return false;
        if (filters.employee !== 'all' && entry.employeeId !== filters.employee) return false;
        if (filters.status !== 'all' && entry.status !== filters.status) return false;
        return true;
    });

    const productivity = (() => {
        const todayHours = calculateTotalHours(filteredEntries.filter(e =>
            new Date(e.date).toDateString() === new Date().toDateString()
        ));
        const targetHours = 8;
        return Math.min(Math.round((todayHours / targetHours) * 100), 100);
    })();

    if (loading) {
        return <LoadingSpinner />;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Time Tracking</h1>
                    <p className="text-gray-600">
                        {isAdmin ? 'Track and manage employee work hours' : 'Track your work hours and productivity'}
                    </p>
                </div>
            </div>

            {/* Timer Widget */}
            {user?.role !== 'ADMIN' && (
                <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4">Active Timer</h2>
                    {activeTimer ? (
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-3xl font-bold text-gray-800 mb-2">
                                    {(() => {
                                        const now = currentTime;
                                        const start = new Date(activeTimer.startTime);
                                        let diffMs = now - start;
                                        if (diffMs < 0) diffMs = 0;

                                        // Add previous accumulated duration
                                        if (activeTimer.previousDuration) {
                                            diffMs += activeTimer.previousDuration;
                                        }

                                        const diffMins = Math.floor(diffMs / 60000);
                                        const hours = Math.floor(diffMins / 60);
                                        const minutes = diffMins % 60;
                                        const seconds = Math.floor((diffMs % 1000) / 1000) + Math.floor((diffMs % 60000) / 1000);
                                        // The second calculation was simpler:
                                        const secs = Math.floor((diffMs % 60000) / 1000);

                                        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')} `;
                                    })()}
                                </div>
                                <p className="text-gray-600">Status: <span className="font-bold text-green-600">Actual Work</span> - <span className="font-medium">{activeTimer.task}</span></p>
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={pauseTimer}
                                    className="px-6 py-3 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors duration-200 flex items-center shadow-md active:scale-95"
                                >
                                    <Pause className="h-5 w-5 mr-2" />
                                    Break
                                </button>
                                <button
                                    onClick={stopTimer}
                                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 flex items-center shadow-md active:scale-95"
                                >
                                    <Users className="h-5 w-5 mr-2" />
                                    Stop
                                </button>
                            </div>
                        </div>
                    ) : pausedTimer ? (
                        <div className="text-center py-8">
                            <div className="mb-4">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 mb-2">
                                    On Break
                                </span>
                                <h3 className="text-lg font-medium text-gray-700">Resumed from: {pausedTimer.task}</h3>
                                <p className="text-sm text-gray-500 mt-1">Paused at: {(() => {
                                    const ms = pausedTimer.durationMs || 0;
                                    const hrs = Math.floor(ms / 3600000);
                                    const mins = Math.floor((ms % 3600000) / 60000);
                                    const secs = Math.floor((ms % 60000) / 1000);
                                    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')} `;
                                })()}</p>
                            </div>
                            <div className="flex justify-center space-x-4">
                                <button
                                    onClick={resumeTimer}
                                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center shadow-md active:scale-95"
                                >
                                    <Play className="h-5 w-5 mr-2" />
                                    Resume Working
                                </button>
                                <button
                                    onClick={() => setPausedTimer(null)}
                                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center shadow-sm"
                                >
                                    Start New
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Project (Optional)</label>
                                    <select
                                        value={timerSelection.projectId}
                                        onChange={(e) => setTimerSelection({ ...timerSelection, projectId: e.target.value, taskId: 'none' })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="none">No Project (Independent Task)</option>
                                        {projects.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                {isAdmin && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Select Task</label>
                                        <select
                                            value={timerSelection.taskId}
                                            onChange={(e) => setTimerSelection({ ...timerSelection, taskId: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="none">Enter Manual Description</option>
                                            {userTasks
                                                .filter(t => timerSelection.projectId === 'none' || t.projectId === timerSelection.projectId)
                                                .map(t => (
                                                    <option key={t.id} value={t.id}>{t.title}</option>
                                                ))
                                            }
                                        </select>
                                    </div>
                                )}
                                {(timerSelection.taskId === 'none' || !isAdmin) && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Task Description</label>
                                        <input
                                            type="text"
                                            value={timerSelection.description}
                                            onChange={(e) => setTimerSelection({ ...timerSelection, description: e.target.value })}
                                            placeholder="What are you working on?"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                        />
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-center">
                                <button
                                    onClick={startTimer}
                                    className="px-10 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-all duration-200 flex items-center shadow-lg active:scale-95 hover:shadow-xl font-bold"
                                >
                                    <Play className="h-6 w-6 mr-3" />
                                    Start Actual Work
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Filters</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Project
                        </label>
                        <select
                            value={filters.project}
                            onChange={(e) => setFilters({ ...filters, project: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Projects</option>
                            {projects.map(project => (
                                <option key={project.id} value={project.id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {isAdmin && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Employee
                            </label>
                            <select
                                value={filters.employee}
                                onChange={(e) => setFilters({ ...filters, employee: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="all">All Employees</option>
                                {employees.map(emp => (
                                    <option key={emp.employeeId} value={emp.employeeId}>
                                        {emp.firstName} {emp.lastName}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Date Range
                        </label>
                        <select
                            value={filters.dateRange}
                            onChange={(e) => setFilters({ ...filters, dateRange: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                        </select>
                    </div>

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
                            <option value="RUNNING">Running</option>
                            <option value="COMPLETED">Completed</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button
                            onClick={() => setFilters({ project: 'all', employee: 'all', dateRange: 'today', status: 'all' })}
                            className="w-full px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center justify-center"
                        >
                            <Filter className="h-4 w-4 mr-2" />
                            Clear Filters
                        </button>
                    </div>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Clock className="h-5 w-5 text-blue-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Hours Today</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {calculateTotalHours(filteredEntries.filter(e =>
                            new Date(e.date).toDateString() === new Date().toDateString()
                        )).toFixed(1)}h
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Calendar className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">This Week</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {calculateTotalHours(filteredEntries.filter(e => {
                            const entryDate = new Date(e.date);
                            const now = new Date();
                            const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
                            startOfWeek.setHours(0, 0, 0, 0);
                            return entryDate >= startOfWeek;
                        })).toFixed(1)}h
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <Users className="h-5 w-5 text-purple-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Total Entries</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">
                        {filteredEntries.length}
                    </p>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center">
                        <TrendingUp className="h-5 w-5 text-orange-600 mr-2" />
                        <span className="text-sm font-medium text-gray-600">Productivity</span>
                    </div>
                    <p className="text-2xl font-bold mt-2">{productivity}%</p>
                </div>
            </div>

            {/* Time Entries Table */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100">
                <DataTable
                    columns={[
                        ...(isAdmin ? [{
                            field: 'employeeId',
                            header: 'Employee',
                            sortable: true,
                            render: (value) => {
                                const emp = employees.find(e => e.employeeId === value);
                                return emp ? `${emp.firstName} ${emp.lastName} (${value})` : value;
                            }
                        }] : []),
                        { field: 'projectId', header: 'Project', sortable: true },
                        { field: 'description', header: 'Task', sortable: true },
                        {
                            field: 'date', header: 'Date', sortable: true,
                            render: (value) => new Date(value).toLocaleDateString()
                        },
                        {
                            field: 'durationMinutes', header: 'Duration', sortable: true,
                            render: (value) => formatDuration(value || 0)
                        },
                        {
                            field: 'status', header: 'Status', sortable: true,
                            render: (value) => (
                                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${value === 'RUNNING' ? 'bg-green-100 text-green-800' :
                                    value === 'COMPLETED' ? 'bg-blue-100 text-blue-800' :
                                        value === 'APPROVED' ? 'bg-purple-100 text-purple-800' :
                                            'bg-gray-100 text-gray-800'
                                    }`}>
                                    {value === 'RUNNING' ? 'ACTUAL WORK' : value}
                                </span>
                            )
                        },
                    ]}
                    data={filteredEntries}
                    actions={(entry) => (
                        <div className="flex space-x-2">
                            <button className="text-blue-600 hover:text-blue-900" title="Edit">
                                <Edit className="h-4 w-4" />
                            </button>
                            <button className="text-gray-600 hover:text-gray-900" title="Delete">
                                <Trash2 className="h-4 w-4" />
                            </button>
                        </div>
                    )}
                    emptyMessage="No time entries found. Start tracking time to see entries here."
                    itemsPerPage={10}
                    totalPages={Math.ceil(filteredEntries.length / 10)}
                />
            </div>

            {/* Weekly Summary */}
            <div className="mt-6 bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Weekly Summary (Hours)</h2>
                <div className="grid grid-cols-7 gap-2 h-48">
                    {getWeeklySummaryData().map((data) => (
                        <div key={data.day} className="flex flex-col items-center group">
                            <div className="flex-1 w-full bg-gray-50 rounded-lg relative overflow-hidden">
                                <div
                                    className="absolute bottom-0 left-0 right-0 bg-blue-500 rounded-t-lg transition-all duration-500 ease-out group-hover:bg-blue-600"
                                    style={{ height: `${Math.min((data.hours / 12) * 100, 100)}% ` }}
                                >
                                    {data.hours > 0 && (
                                        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                            {data.hours.toFixed(1)}h
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="text-xs text-gray-500 mt-2 font-medium">{data.day}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TimeTrackingPage;