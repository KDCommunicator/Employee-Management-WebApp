import { AlertCircle, Calendar, Download, Filter, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { attendanceAPI } from '../../api/attendance';

import DataTable from '../shared/DataTable';

const AttendanceReport = () => {
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reportData, setReportData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        // Set default date range (last 30 days)
        const end = new Date();
        const start = new Date();
        start.setDate(start.getDate() - 30);

        setStartDate(start.toISOString().split('T')[0]);
        setEndDate(end.toISOString().split('T')[0]);
    }, []);

    const generateReport = async () => {
        if (!startDate || !endDate) {
            alert('Please select date range');
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const data = await attendanceAPI.getAttendanceByDateRange(startDate, endDate);
            setReportData(data);
        } catch (error) {
            console.error('Error generating report:', error);
            setError(error.message || 'Failed to generate attendance report. Please try again.');
            setReportData(null);
        } finally {
            setLoading(false);
        }
    };

    const exportReport = () => {
        if (!reportData) return;

        // Create CSV content
        const headers = ['Date', 'Status', 'Check-in', 'Check-out', 'Hours Worked', 'Late Minutes'];
        const csvContent = [
            headers.join(','),
            ...reportData.dailyData.map(row => [
                row.date,
                row.status,
                row.checkIn,
                row.checkOut,
                row.hoursWorked.toFixed(2),
                row.lateMinutes,
            ].join(','))
        ].join('\n');

        // Create download link
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance-report-${startDate}-to-${endDate}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    };

    const departmentColumns = [
        {
            field: 'department',
            header: 'Department',
            sortable: true,
            render: (value) => <div className="text-sm font-medium text-gray-900">{value}</div>
        },
        {
            field: 'present',
            header: 'Present',
            sortable: true,
            render: (value) => <div className="text-sm text-gray-900">{value}</div>
        },
        {
            field: 'absent',
            header: 'Absent',
            sortable: true,
            render: (value) => <div className="text-sm text-gray-900">{value}</div>
        },
        {
            field: 'late',
            header: 'Late',
            sortable: true,
            render: (value) => <div className="text-sm text-gray-900">{value}</div>
        },
        {
            field: 'attendanceRate', // This assumes we can pass a computed field or handle it in render if not in data object directly. 
            // Better to compute it in render or map data before passing.
            // Let's rely on render with row data access.
            header: 'Attendance Rate',
            sortable: false,
            render: (_, dept) => {
                const total = dept.present + dept.absent;
                const rate = total > 0 ? ((dept.present / total) * 100).toFixed(1) : 0;
                return (
                    <div className="flex items-center">
                        <div className="w-full bg-gray-200 rounded-full h-2 mr-3 max-w-[100px]">
                            <div
                                className="bg-green-600 h-2 rounded-full"
                                style={{ width: `${rate}%` }}
                            ></div>
                        </div>
                        <span className="text-sm font-medium">{rate}%</span>
                    </div>
                );
            }
        }
    ];

    const dailyColumns = [
        {
            field: 'date',
            header: 'Date',
            sortable: true,
            render: (value) => new Date(value).toLocaleDateString('en-US')
        },
        {
            field: 'day', // Not in data, computed
            header: 'Day',
            sortable: false,
            render: (_, row) => new Date(row.date).toLocaleDateString('en-US', { weekday: 'short' })
        },
        {
            field: 'status',
            header: 'Status',
            sortable: true,
            render: (value) => (
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${value === 'PRESENT'
                    ? 'bg-green-100 text-green-800'
                    : value === 'ABSENT'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                    {value}
                </span>
            )
        },
        {
            field: 'checkIn',
            header: 'Check-in',
            sortable: true,
            render: (value) => value || '--:--'
        },
        {
            field: 'checkOut',
            header: 'Check-out',
            sortable: true,
            render: (value) => value || '--:--'
        },
        {
            field: 'hoursWorked',
            header: 'Hours',
            sortable: true,
            render: (value) => value ? `${value.toFixed(1)}h` : '--'
        },
        {
            field: 'lateMinutes',
            header: 'Late',
            sortable: true,
            render: (value) => value ? `${value}m` : '--'
        }
    ];

    return (
        <div>
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Attendance Reports</h1>
                    <p className="text-gray-600">Generate and analyze attendance reports</p>
                </div>
                <button
                    onClick={exportReport}
                    disabled={!reportData}
                    className="mt-4 md:mt-0 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                    <Download className="h-5 w-5 mr-2" />
                    Export Report
                </button>
            </div>

            {/* Date Range Selector */}
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Select Date Range</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div className="flex items-end">
                        <button
                            onClick={generateReport}
                            disabled={loading}
                            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {loading ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Filter className="h-5 w-5 mr-2" />
                                    Generate Report
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-6 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-3" />
                    <div>
                        <p className="font-semibold">Error generating report</p>
                        <p className="text-sm">{error}</p>
                    </div>
                </div>
            )}

            {reportData && (
                <>
                    {/* Summary Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center">
                                <Calendar className="h-5 w-5 text-blue-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Working Days</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.workingDays}</p>
                            <p className="text-sm text-gray-500">Out of {reportData.summary.totalDays} days</p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center">
                                <TrendingUp className="h-5 w-5 text-green-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Attendance Rate</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.attendanceRate}%</p>
                            <p className="text-sm text-gray-500">{reportData.summary.presentDays} present days</p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center">
                                <Calendar className="h-5 w-5 text-red-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Absent Days</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.absentDays}</p>
                            <p className="text-sm text-gray-500">{reportData.summary.leaveDays} leave days</p>
                        </div>

                        <div className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center">
                                <TrendingUp className="h-5 w-5 text-purple-600 mr-2" />
                                <span className="text-sm font-medium text-gray-600">Avg Hours/Day</span>
                            </div>
                            <p className="text-2xl font-bold mt-2">{reportData.summary.averageHours}h</p>
                            <p className="text-sm text-gray-500">Per working day</p>
                        </div>
                    </div>

                    {/* Department Stats */}
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800">Department-wise Attendance</h3>
                        </div>
                        <DataTable
                            columns={departmentColumns}
                            data={reportData.departmentStats}
                            loading={false}
                            itemsPerPage={10}
                            totalPages={Math.ceil(reportData.departmentStats.length / 10)}
                            emptyMessage="No department data available."
                        />
                    </div>

                    {/* Daily Attendance */}
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <h3 className="text-lg font-semibold text-gray-800">Daily Attendance Details</h3>
                        </div>
                        <DataTable
                            columns={dailyColumns}
                            data={reportData.dailyData}
                            loading={false}
                            itemsPerPage={10}
                            totalPages={Math.ceil(reportData.dailyData.length / 10)}
                            emptyMessage="No daily attendance records found."
                        />
                    </div>
                </>
            )}
        </div>
    );
};

export default AttendanceReport;