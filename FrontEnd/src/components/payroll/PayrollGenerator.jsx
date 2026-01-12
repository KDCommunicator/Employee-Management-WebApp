import { AlertCircle, Calculator, Calendar, CheckCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { payrollAPI } from '../../api/payroll';
import DataTable from '../shared/DataTable';

const PayrollGenerator = () => {
    const navigate = useNavigate();
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [selectedEmployees, setSelectedEmployees] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [employeeDetails, setEmployeeDetails] = useState({});
    const [loading, setLoading] = useState(false);
    const [previewData, setPreviewData] = useState(null);
    const [step, setStep] = useState(1);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (step >= 2) {
            fetchEmployees();
        }
    }, [step]);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await employeesAPI.getAll();
            const activeEmployees = Array.isArray(data) ? data.filter(emp => emp.status === 'ACTIVE') : [];
            setEmployees(activeEmployees);

            // Fetch attendance for each employee for the selected month
            const details = {};
            for (const emp of activeEmployees) {
                try {
                    const attendanceData = await calculateAttendance(emp.employeeId, month);
                    details[emp.employeeId] = {
                        ...emp,
                        ...attendanceData,
                        basicSalary: emp.salary || 0,
                    };
                } catch (err) {
                    console.warn(`Could not fetch attendance for ${emp.employeeId}, using defaults`, err);
                    details[emp.employeeId] = {
                        ...emp,
                        workingDays: 22,
                        presentDays: 22,
                        absentDays: 0,
                        leaveDays: 0,
                        lateDays: 0,
                        overtimeDays: 0,
                        basicSalary: emp.salary || 0,
                    };
                }
            }
            setEmployeeDetails(details);
        } catch (error) {
            console.error('Error fetching employees for payroll:', error);
            setError('Failed to load employee data for payroll generation.');
        } finally {
            setLoading(false);
        }
    };

    const calculateAttendance = async (employeeId, monthStr) => {
        const [year, monthNum] = monthStr.split('-').map(Number);
        const startDate = new Date(year, monthNum - 1, 1).toISOString().split('T')[0];
        const endDate = new Date(year, monthNum, 0).toISOString().split('T')[0];

        try {
            const summary = await attendanceAPI.getAttendanceSummary(employeeId, startDate, endDate);

            // Map summary data or use safe defaults
            return {
                workingDays: summary.workingDays || 22,
                presentDays: summary.presentDays || 0,
                absentDays: summary.absentDays || 0,
                leaveDays: summary.leaveDays || 0,
                lateDays: summary.lateDays || 0,
                overtimeDays: summary.overtimeDays || 0,
            };
        } catch (error) {
            throw error;
        }
    };

    const calculatePayrollForEmployee = (employee) => {
        const basicSalary = employee.basicSalary || 0;
        const dailyRate = basicSalary / (employee.workingDays || 22);

        // Calculate earnings
        const hra = basicSalary * 0.4; // 40% HRA
        const specialAllowance = basicSalary * 0.2; // 20% special allowance
        const overtimePay = (employee.overtimeDays || 0) * dailyRate * 1.5; // 1.5x for overtime
        const totalEarnings = basicSalary + hra + specialAllowance + overtimePay;

        // Calculate deductions
        const pfDeduction = basicSalary * 0.12; // 12% PF
        const esiDeduction = totalEarnings * 0.0175; // 1.75% ESI
        const tds = totalEarnings > 250000 ? totalEarnings * 0.05 : 0; // 5% TDS if > 2.5L
        const professionalTax = 200; // Fixed professional tax
        const absentDeduction = (employee.absentDays || 0) * dailyRate;
        const totalDeductions = pfDeduction + esiDeduction + tds + professionalTax + absentDeduction;

        // Calculate net salary
        const netSalary = totalEarnings - totalDeductions;

        return {
            basicSalary,
            hra,
            specialAllowance,
            overtimePay,
            totalEarnings,
            pfDeduction,
            esiDeduction,
            tds,
            professionalTax,
            absentDeduction,
            totalDeductions,
            netSalary,
        };
    };

    const handleSelectAll = () => {
        if (selectedEmployees.length === employees.length) {
            setSelectedEmployees([]);
        } else {
            setSelectedEmployees(employees.map(emp => emp.employeeId));
        }
    };

    const handleToggleEmployee = (employeeId) => {
        setSelectedEmployees(prev =>
            prev.includes(employeeId)
                ? prev.filter(id => id !== employeeId)
                : [...prev, employeeId]
        );
    };

    const generatePreview = () => {
        const preview = selectedEmployees.map(employeeId => {
            const employee = employeeDetails[employeeId];
            const payroll = calculatePayrollForEmployee(employee);

            return {
                employeeId,
                employeeName: `${employee.firstName} ${employee.lastName}`,
                department: employee.department,
                ...payroll,
            };
        });

        setPreviewData(preview);
        setStep(3);
    };

    const handleGeneratePayroll = async () => {
        try {
            setLoading(true);
            await payrollAPI.generate(month, selectedEmployees);
            setStep(4);
        } catch (error) {
            console.error('Error generating payroll:', error);
            alert('Failed to generate payroll');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount || 0);
    };

    const getTotalSummary = () => {
        if (!previewData) return null;

        return previewData.reduce((summary, item) => ({
            totalEarnings: summary.totalEarnings + item.totalEarnings,
            totalDeductions: summary.totalDeductions + item.totalDeductions,
            netSalary: summary.netSalary + item.netSalary,
            employeeCount: summary.employeeCount + 1,
        }), { totalEarnings: 0, totalDeductions: 0, netSalary: 0, employeeCount: 0 });
    };

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">Generate Payroll</h1>
                <p className="text-gray-600">Create payroll for employees for a specific period</p>
            </div>

            {/* Progress Steps */}
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    {[1, 2, 3, 4].map((stepNum) => (
                        <div key={stepNum} className="flex flex-col items-center">
                            <div className={`h-10 w-10 rounded-full flex items-center justify-center mb-2 ${step === stepNum
                                ? 'bg-blue-600 text-white'
                                : step > stepNum
                                    ? 'bg-green-600 text-white'
                                    : 'bg-gray-200 text-gray-600'
                                }`}>
                                {step > stepNum ? <CheckCircle className="h-5 w-5" /> : stepNum}
                            </div>
                            <span className="text-sm font-medium">
                                {['Select Month', 'Select Employees', 'Preview', 'Generate'][stepNum - 1]}
                            </span>
                        </div>
                    ))}
                </div>
                <div className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-blue-600 transition-all duration-300"
                        style={{ width: `${((step - 1) / 3) * 100}%` }}
                    ></div>
                </div>
            </div>

            {/* Step 1: Select Month */}
            {step === 1 && (
                <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
                    <Calendar className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Select Payroll Month</h2>
                    <p className="text-gray-600 mb-6">Choose the month for which you want to generate payroll</p>

                    <div className="max-w-xs mx-auto">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Month
                        </label>
                        <input
                            type="month"
                            value={month}
                            onChange={(e) => setMonth(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-lg"
                        />
                    </div>

                    <div className="mt-8">
                        <button
                            onClick={() => setStep(2)}
                            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                            Continue to Select Employees
                        </button>
                    </div>
                </div>
            )}

            {/* Step 2: Select Employees */}
            {step === 2 && (
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">Select Employees</h2>
                            <p className="text-gray-600">Select employees for payroll generation for {month}</p>
                        </div>
                        <button
                            onClick={handleSelectAll}
                            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200"
                        >
                            {selectedEmployees.length === employees.length ? 'Deselect All' : 'Select All'}
                        </button>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-2xl mb-6 flex items-center">
                            <AlertCircle className="h-5 w-5 mr-3" />
                            <div>
                                <p className="font-semibold">Error</p>
                                <p className="text-sm">{error}</p>
                            </div>
                        </div>
                    )}

                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                                {employees.map((employee) => (
                                    <div
                                        key={employee.employeeId}
                                        onClick={() => handleToggleEmployee(employee.employeeId)}
                                        className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${selectedEmployees.includes(employee.employeeId)
                                            ? 'border-blue-500 bg-blue-50'
                                            : 'border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <div className="flex items-center">
                                            <div className={`h-5 w-5 rounded-full border mr-3 flex items-center justify-center ${selectedEmployees.includes(employee.employeeId)
                                                ? 'bg-blue-600 border-blue-600'
                                                : 'border-gray-300'
                                                }`}>
                                                {selectedEmployees.includes(employee.employeeId) && (
                                                    <CheckCircle className="h-3 w-3 text-white" />
                                                )}
                                            </div>
                                            <div>
                                                <h3 className="font-medium text-gray-900">
                                                    {employee.firstName} {employee.lastName}
                                                </h3>
                                                <p className="text-sm text-gray-500">{employee.department}</p>
                                            </div>
                                            <div className="ml-auto text-right">
                                                <div className="text-sm font-semibold text-gray-900">
                                                    {formatCurrency(employee.salary || 0)}
                                                </div>
                                                <div className="text-xs text-gray-500">Monthly</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="flex justify-between items-center pt-6 border-t">
                                <button
                                    onClick={() => setStep(1)}
                                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                                >
                                    Back
                                </button>
                                <div className="text-sm text-gray-600">
                                    {selectedEmployees.length} of {employees.length} employees selected
                                </div>
                                <button
                                    onClick={generatePreview}
                                    disabled={selectedEmployees.length === 0}
                                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Preview Payroll
                                </button>
                            </div>
                        </>
                    )}
                </div>
            )}

            {/* Step 3: Preview */}
            {step === 3 && previewData && (
                <div>
                    <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-6">Payroll Preview</h2>
                        <p className="text-gray-600 mb-4">
                            Review the payroll details before generation. Total: {previewData.length} employees
                        </p>

                        <div className="overflow-x-auto">
                            <DataTable
                                columns={[
                                    {
                                        field: 'employeeName',
                                        header: 'Employee',
                                        sortable: true,
                                        render: (value, row) => (
                                            <div>
                                                <div className="font-medium text-gray-900">{value}</div>
                                                <div className="text-sm text-gray-500">{row.department}</div>
                                            </div>
                                        )
                                    },
                                    {
                                        field: 'basicSalary',
                                        header: 'Basic Salary',
                                        sortable: true,
                                        render: (value) => <div className="text-sm text-gray-900">{formatCurrency(value)}</div>
                                    },
                                    {
                                        field: 'totalEarnings',
                                        header: 'Earnings',
                                        sortable: true,
                                        render: (value) => <div className="text-sm text-gray-900">{formatCurrency(value)}</div>
                                    },
                                    {
                                        field: 'totalDeductions',
                                        header: 'Deductions',
                                        sortable: true,
                                        render: (value) => <div className="text-sm text-gray-900">{formatCurrency(value)}</div>
                                    },
                                    {
                                        field: 'netSalary',
                                        header: 'Net Salary',
                                        sortable: true,
                                        render: (value) => <div className="font-semibold text-gray-900">{formatCurrency(value)}</div>
                                    }
                                ]}
                                data={previewData}
                                loading={false}
                                itemsPerPage={10}
                                totalPages={Math.ceil(previewData.length / 10)}
                                emptyMessage="No payroll preview data available."
                            />
                        </div>

                        {/* Summary */}
                        {getTotalSummary() && (
                            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <div>
                                        <div className="text-sm text-gray-600">Total Employees</div>
                                        <div className="text-xl font-bold text-gray-900">
                                            {getTotalSummary().employeeCount}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-600">Total Earnings</div>
                                        <div className="text-xl font-bold text-green-600">
                                            {formatCurrency(getTotalSummary().totalEarnings)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-600">Total Deductions</div>
                                        <div className="text-xl font-bold text-red-600">
                                            {formatCurrency(getTotalSummary().totalDeductions)}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-sm text-gray-600">Net Payroll</div>
                                        <div className="text-xl font-bold text-blue-600">
                                            {formatCurrency(getTotalSummary().netSalary)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-between pt-6 border-t">
                            <button
                                onClick={() => setStep(2)}
                                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                            >
                                Back
                            </button>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => setStep(2)}
                                    className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                                >
                                    Make Changes
                                </button>
                                <button
                                    onClick={handleGeneratePayroll}
                                    disabled={loading}
                                    className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                >
                                    {loading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <Calculator className="h-5 w-5 mr-2" />
                                            Generate Payroll
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Important Notes */}
                    <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
                        <div className="flex items-start">
                            <AlertCircle className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
                            <div>
                                <h3 className="font-semibold text-yellow-800 mb-2">Important Notes</h3>
                                <ul className="text-yellow-700 text-sm space-y-1">
                                    <li>• Payroll generation cannot be undone. Please review carefully.</li>
                                    <li>• Once generated, you can process payments for each employee.</li>
                                    <li>• Employees will be notified once payroll is generated.</li>
                                    <li>• Any corrections after generation require manual adjustments.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
                <div className="bg-white rounded-2xl shadow-sm p-8 text-center">
                    <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                    <h2 className="text-xl font-semibold text-gray-800 mb-4">Payroll Generated Successfully!</h2>
                    <p className="text-gray-600 mb-6">
                        Payroll for {month} has been generated for {selectedEmployees.length} employees.
                    </p>

                    <div className="max-w-md mx-auto bg-gray-50 rounded-lg p-6 mb-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <div className="text-sm text-gray-600">Month</div>
                                <div className="font-semibold">{month}</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Employees</div>
                                <div className="font-semibold">{selectedEmployees.length}</div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Total Amount</div>
                                <div className="font-semibold text-green-600">
                                    {formatCurrency(getTotalSummary()?.netSalary || 0)}
                                </div>
                            </div>
                            <div>
                                <div className="text-sm text-gray-600">Status</div>
                                <div className="font-semibold text-blue-600">Generated</div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center space-x-4">
                        <button
                            onClick={() => navigate('/payroll')}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                        >
                            View Payroll List
                        </button>
                        <button
                            onClick={() => {
                                setStep(1);
                                setSelectedEmployees([]);
                                setPreviewData(null);
                            }}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                        >
                            Generate Another
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PayrollGenerator;