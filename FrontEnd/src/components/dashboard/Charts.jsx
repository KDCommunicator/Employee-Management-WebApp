
export const AttendanceChart = ({ data = [] }) => {
    // Implementation from previous code
    return (
        <div className="bg-white rounded-2xl shadow-sm p-6">
            {/* Attendance chart implementation */}
        </div>
    );
};

export const PerformanceChart = ({ data = [] }) => {
    // Implementation from previous code
    return (
        <div className="bg-white rounded-2xl shadow-sm p-6">
            {/* Performance chart implementation */}
        </div>
    );
};

export const DepartmentChart = ({ data = [] }) => {
    const departmentData = data.length > 0 ? data : [
        { department: 'Engineering', employees: 45, attendance: 92 },
        { department: 'Sales', employees: 30, attendance: 88 },
        { department: 'Marketing', employees: 25, attendance: 85 },
        { department: 'HR', employees: 15, attendance: 95 },
        { department: 'Finance', employees: 20, attendance: 90 },
    ];

    return (
        <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Department Overview</h3>
            <div className="space-y-4">
                {departmentData.map((dept, index) => (
                    <div key={index} className="space-y-2">
                        <div className="flex justify-between">
                            <span className="font-medium text-gray-700">{dept.department}</span>
                            <span className="text-sm text-gray-600">{dept.employees} employees • {dept.attendance}% attendance</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${dept.attendance}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export const RevenueChart = ({ data = [] }) => {
    const revenueData = data.length > 0 ? data : [
        { month: 'Jan', revenue: 45000, expenses: 30000 },
        { month: 'Feb', revenue: 52000, expenses: 32000 },
        { month: 'Mar', revenue: 48000, expenses: 31000 },
        { month: 'Apr', revenue: 55000, expenses: 33000 },
        { month: 'May', revenue: 60000, expenses: 35000 },
        { month: 'Jun', revenue: 65000, expenses: 38000 },
    ];

    const maxValue = Math.max(...revenueData.map(d => Math.max(d.revenue, d.expenses)));

    return (
        <div className="bg-white rounded-2xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-6">Revenue vs Expenses</h3>
            <div className="flex items-end h-48 space-x-2">
                {revenueData.map((item, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                        <div className="w-full flex space-x-1 h-40">
                            <div
                                className="flex-1 bg-green-500 rounded-t"
                                style={{ height: `${(item.revenue / maxValue) * 100}%` }}
                                title={`Revenue: $${item.revenue.toLocaleString()}`}
                            ></div>
                            <div
                                className="flex-1 bg-red-500 rounded-t"
                                style={{ height: `${(item.expenses / maxValue) * 100}%` }}
                                title={`Expenses: $${item.expenses.toLocaleString()}`}
                            ></div>
                        </div>
                        <div className="text-xs text-gray-600 mt-2">{item.month}</div>
                    </div>
                ))}
            </div>
            <div className="flex justify-center space-x-6 mt-6">
                <div className="flex items-center">
                    <div className="h-3 w-3 bg-green-500 rounded mr-2"></div>
                    <span className="text-sm text-gray-600">Revenue</span>
                </div>
                <div className="flex items-center">
                    <div className="h-3 w-3 bg-red-500 rounded mr-2"></div>
                    <span className="text-sm text-gray-600">Expenses</span>
                </div>
            </div>
        </div>
    );
};