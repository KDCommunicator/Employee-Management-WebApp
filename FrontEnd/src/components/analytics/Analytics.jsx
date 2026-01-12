import { BarChart3, BrainCircuit, GraduationCap, TrendingUp, Users, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import { analyticsAPI } from '../../api/analytics';
import LoadingSpinner from '../common/LoadingSpinner';

const Analytics = () => {
    const [loading, setLoading] = useState(true);
    const [strategicData, setStrategicData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchStrategicInsights = async () => {
            try {
                setLoading(true);
                const data = await analyticsAPI.getStrategicInsights();
                setStrategicData(data);
                setError(null);
            } catch (err) {
                console.error('Error fetching strategic insights:', err);
                setError('Failed to load strategic insights. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchStrategicInsights();
    }, []);

    if (loading) return <LoadingSpinner />;

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] bg-red-50 rounded-2xl border border-red-100 p-8">
                <p className="text-red-600 font-medium mb-4">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    if (!strategicData) return null;

    const {
        talentDensity = 0,
        highPerformerCount = 0,
        avgTenureDays = 0,
        turnoverRiskCount = 0,
        avgRatingTrained = 0,
        avgRatingUntrained = 0,
        trainingImpact = 0,
        correlationLabel = 'N/A',
        totalProjectBudget = 0,
        totalProjectSpent = 0,
        budgetUtilization = 0,
        projectEfficiency = 0,
        avgMarketSalary = 0,
        departmentTalentMix = {}
    } = strategicData || {};

    return (
        <div className="space-y-8 p-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-900">Strategic Manager Dashboard</h1>
                <p className="text-gray-500 mt-2">Executive-level insights and organizational health metrics.</p>
            </header>

            {/* Top KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard
                    title="Talent Density"
                    value={`${talentDensity.toFixed(1)}%`}
                    subtitle={`${highPerformerCount} High Performers`}
                    icon={<BrainCircuit className="text-blue-600" />}
                    trend="N/A"
                    trendUp={true}
                />
                <KpiCard
                    title="Retention Health"
                    value={`${Math.round(avgTenureDays / 30)} mo`}
                    subtitle="Average Tenure"
                    icon={<Users className="text-green-600" />}
                    trend={`${turnoverRiskCount} At Risk`}
                    trendUp={false}
                />
                <KpiCard
                    title="Training Impact"
                    value={`+${trainingImpact.toFixed(1)}`}
                    subtitle="Performance Lift"
                    icon={<GraduationCap className="text-purple-600" />}
                    trend="ROI Basis"
                    trendUp={true}
                />
                <KpiCard
                    title="Budget Utilization"
                    value={`${budgetUtilization.toFixed(1)}%`}
                    subtitle={`$${(totalProjectSpent / 1000).toFixed(1)}k Spent`}
                    icon={<Wallet className="text-orange-600" />}
                    trend="Portfolio"
                    trendUp={true}
                />
            </div>

            {/* Strategic Insights Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Department Talent Distribution */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-800">Department Talent Mix</h3>
                        <BarChart3 className="text-gray-400 h-5 w-5" />
                    </div>
                    <div className="space-y-6">
                        {Object.entries(departmentTalentMix).map(([dept, ratings]) => {
                            const total = Object.values(ratings).reduce((a, b) => a + b, 0);
                            const high = ratings.HIGH || 0;
                            const mid = ratings.MID || 0;
                            const low = ratings.LOW || 0;
                            const unrated = ratings.UNRATED || 0;

                            return (
                                <div key={dept} className="space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="font-semibold text-gray-700">{dept}</span>
                                        <span className="text-gray-500">{total} Employees</span>
                                    </div>
                                    <div className="flex h-4 w-full rounded-full overflow-hidden bg-gray-100">
                                        <div style={{ width: `${(high / total) * 100}%` }} className="bg-blue-600 h-full" title="High Performer" />
                                        <div style={{ width: `${(mid / total) * 100}%` }} className="bg-blue-300 h-full" title="Mid Performer" />
                                        <div style={{ width: `${(low / total) * 100}%` }} className="bg-orange-300 h-full" title="Needs Improvement" />
                                        <div style={{ width: `${(unrated / total) * 100}%` }} className="bg-gray-300 h-full" title="Unrated" />
                                    </div>
                                    <div className="flex gap-4 mt-2">
                                        <LegendItem color="bg-blue-600" label="High" />
                                        <LegendItem color="bg-blue-300" label="Mid" />
                                        <LegendItem color="bg-orange-300" label="Low" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Efficiency Correlation */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-gray-800">Training vs. Performance</h3>
                        <TrendingUp className="text-gray-400 h-5 w-5" />
                    </div>
                    <div className="flex flex-col items-center justify-center h-[280px]">
                        <div className="flex items-end gap-12 w-full max-w-sm justify-center mb-8">
                            <ComparisonBar
                                label="Trained"
                                value={avgRatingTrained}
                                color="bg-purple-600"
                                max={5}
                            />
                            <ComparisonBar
                                label="Untrained"
                                value={avgRatingUntrained}
                                color="bg-gray-400"
                                max={5}
                            />
                        </div>
                        <div className="text-center">
                            <p className="text-sm text-gray-500">Correlation Coefficient</p>
                            <p className="text-2xl font-bold text-gray-900">{correlationLabel}</p>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-2">
                                Dynamic Indexing
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Project Financial Health */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800">Workforce Financial Optimization</h3>
                        <p className="text-sm text-gray-500">Projected project cost vs. actual consumption across all active projects.</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Total Portfolio Budget</p>
                        <p className="text-2xl font-bold text-gray-900">${(totalProjectBudget / 1000).toFixed(1)}k</p>
                    </div>
                </div>

                <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                        <div>
                            <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                                Budget Burn
                            </span>
                        </div>
                        <div className="text-right">
                            <span className="text-xs font-semibold inline-block text-blue-600">
                                {budgetUtilization.toFixed(1)}%
                            </span>
                        </div>
                    </div>
                    <div className="overflow-hidden h-4 mb-4 text-xs flex rounded bg-blue-100">
                        <div style={{ width: `${budgetUtilization}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-600 transition-all duration-500"></div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                    <HealthMetric
                        label="Portfolio Adherence"
                        status={budgetUtilization > 90 ? "CRITICAL" : "HEALTHY"}
                        value={budgetUtilization > 100 ? "Over Budget" : "Under Control"}
                    />
                    <HealthMetric
                        label="Project Efficiency"
                        status={projectEfficiency > 100 ? "OPTIMAL" : "STABLE"}
                        value={`${projectEfficiency.toFixed(1)}%`}
                    />
                    <HealthMetric
                        label="Avg Base Salary"
                        status="MARKET"
                        value={`$${(avgMarketSalary / 1000).toFixed(1)}k`}
                    />
                </div>
            </div>
        </div>
    );
};

const KpiCard = ({ title, value, subtitle, icon, trend, trendUp }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-start mb-4">
            <div className="p-2 bg-gray-50 rounded-lg">
                {icon}
            </div>
            <span className={`text-xs font-bold ${trendUp ? 'text-green-600' : 'text-orange-600'}`}>
                {trend}
            </span>
        </div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <h4 className="text-2xl font-bold text-gray-900">{value}</h4>
        <p className="text-xs text-gray-400 mt-1">{subtitle}</p>
    </div>
);

const LegendItem = ({ color, label }) => (
    <div className="flex items-center gap-2">
        <div className={`h-2 w-2 rounded-full ${color}`} />
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">{label}</span>
    </div>
);

const ComparisonBar = ({ label, value, color, max }) => (
    <div className="flex flex-col items-center gap-3">
        <div className="relative h-40 w-16 bg-gray-50 rounded-2xl overflow-hidden flex items-end">
            <div
                style={{ height: `${(value / max) * 100}%` }}
                className={`w-full ${color} transition-all duration-700 delay-300 flex items-start justify-center pt-2`}
            >
                <span className="text-[10px] font-bold text-white">{value.toFixed(1)}</span>
            </div>
        </div>
        <span className="text-xs font-bold text-gray-600">{label}</span>
    </div>
);

const HealthMetric = ({ label, status, value }) => (
    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200">
        <p className="text-xs font-bold text-gray-400 mb-1 uppercase tracking-tight">{label}</p>
        <div className="flex justify-between items-end">
            <p className="text-lg font-bold text-gray-800">{value}</p>
            <span className={`text-[10px] font-black px-1.5 py-0.5 rounded ${status === 'CRITICAL' ? 'bg-red-100 text-red-600' :
                status === 'HEALTHY' ? 'bg-green-100 text-green-600' :
                    'bg-blue-100 text-blue-600'
                }`}>
                {status}
            </span>
        </div>
    </div>
);

export default Analytics;
