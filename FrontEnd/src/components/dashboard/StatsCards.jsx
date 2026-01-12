import { CheckCircle, Clock, DollarSign, TrendingDown, TrendingUp, Users } from 'lucide-react';

const StatsCards = ({ data }) => {
    const stats = [
        {
            title: 'Total Employees',
            value: data?.totalEmployees || '0',
            change: '+12%',
            trend: 'up',
            icon: <Users className="h-6 w-6 text-blue-600" />,
            color: 'bg-blue-50',
        },
        {
            title: 'Today Attendance',
            value: data?.todayAttendance || '0',
            change: '+5%',
            trend: 'up',
            icon: <Clock className="h-6 w-6 text-green-600" />,
            color: 'bg-green-50',
        },
        {
            title: 'Monthly Payroll',
            value: data?.monthlyPayroll || '$0',
            change: '+8%',
            trend: 'up',
            icon: <DollarSign className="h-6 w-6 text-purple-600" />,
            color: 'bg-purple-50',
        },
        {
            title: 'Task Completion',
            value: data?.taskCompletion || '0%',
            change: '+3%',
            trend: 'up',
            icon: <CheckCircle className="h-6 w-6 text-orange-600" />,
            color: 'bg-orange-50',
        },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => (
                <div key={index} className={`${stat.color} rounded-2xl p-6 shadow-sm`}>
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                            <p className="text-2xl font-bold mt-2">{stat.value}</p>
                            <div className="flex items-center mt-2">
                                {stat.trend === 'up' ? (
                                    <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                                ) : (
                                    <TrendingDown className="h-4 w-4 mr-1 text-red-500" />
                                )}
                                <span className={`text-sm font-medium ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                                    }`}>
                                    {stat.change} from last month
                                </span>
                            </div>
                        </div>
                        <div className="p-3 rounded-full bg-white">
                            {stat.icon}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StatsCards;