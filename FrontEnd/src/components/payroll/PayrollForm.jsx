import { AlertCircle, Calculator, DollarSign, Save, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { payrollAPI } from '../../api/payroll';

const PayrollForm = () => {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        employeeId: '',
        payMonth: new Date().toISOString().slice(0, 7), // YYYY-MM
        basicSalary: 0,
        hra: 0,
        specialAllowance: 0,
        bonus: 0,
        overtimePay: 0,
        incentives: 0,
        otherAllowances: 0,
        pfDeduction: 0,
        esiDeduction: 0,
        tds: 0,
        professionalTax: 200,
        loanDeduction: 0,
        otherDeductions: 0,
        remarks: ''
    });

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const data = await employeesAPI.getAll();
            setEmployees(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching employees:', error);
            setError('Failed to load employees');
        } finally {
            setLoading(false);
        }
    };

    const handleEmployeeChange = (e) => {
        const employeeId = e.target.value;
        const employee = employees.find(emp => emp.employeeId === employeeId);

        if (employee) {
            const basic = employee.salary || 0;
            // Auto-populate based on basic logic
            setFormData(prev => ({
                ...prev,
                employeeId,
                basicSalary: basic,
                hra: basic * 0.4,
                specialAllowance: basic * 0.2,
                pfDeduction: basic * 0.12,
                esiDeduction: (basic * 1.6) * 0.0175, // Approx on gross
                professionalTax: 200
            }));
        } else {
            setFormData(prev => ({ ...prev, employeeId }));
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'remarks' || name === 'employeeId' || name === 'payMonth' ? value : parseFloat(value) || 0
        }));
    };

    const calculateTotals = () => {
        const earnings =
            formData.basicSalary +
            formData.hra +
            formData.specialAllowance +
            formData.bonus +
            formData.overtimePay +
            formData.incentives +
            formData.otherAllowances;

        const deductions =
            formData.pfDeduction +
            formData.esiDeduction +
            formData.tds +
            formData.professionalTax +
            formData.loanDeduction +
            formData.otherDeductions;

        return { earnings, deductions, net: earnings - deductions };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setError(null);

            const submitData = {
                ...formData,
                payrollStatus: 'PENDING',
                paymentMode: 'BANK_TRANSFER'
            };

            await payrollAPI.create(submitData);
            navigate('/payroll');
        } catch (error) {
            console.error('Error creating payroll:', error);
            setError(error.message || 'Failed to create payroll record');
        } finally {
            setSubmitting(false);
        }
    };

    const { earnings, deductions, net } = calculateTotals();

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading form...</div>;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">New Payroll Entry</h1>
                <p className="text-gray-600">Manually add a payroll record for an employee</p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Employee & Period */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <User className="h-5 w-5 mr-2 text-blue-600" />
                        Employee Details
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
                            <select
                                name="employeeId"
                                value={formData.employeeId}
                                onChange={handleEmployeeChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Select Employee</option>
                                {employees.map(emp => (
                                    <option key={emp.employeeId} value={emp.employeeId}>
                                        {emp.firstName} {emp.lastName} ({emp.employeeId})
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Pay Month</label>
                            <input
                                type="month"
                                name="payMonth"
                                value={formData.payMonth}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    </div>
                </div>

                {/* Earnings */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <DollarSign className="h-5 w-5 mr-2 text-green-600" />
                        Earnings
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Basic Salary</label>
                            <input type="number" name="basicSalary" value={formData.basicSalary} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">HRA</label>
                            <input type="number" name="hra" value={formData.hra} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Special Allowance</label>
                            <input type="number" name="specialAllowance" value={formData.specialAllowance} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Bonus</label>
                            <input type="number" name="bonus" value={formData.bonus} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Overtime</label>
                            <input type="number" name="overtimePay" value={formData.overtimePay} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Incentives</label>
                            <input type="number" name="incentives" value={formData.incentives} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Other</label>
                            <input type="number" name="otherAllowances" value={formData.otherAllowances} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t flex justify-between items-center bg-green-50 p-3 rounded-lg">
                        <span className="font-semibold text-gray-700">Total Earnings</span>
                        <span className="font-bold text-green-700">${earnings.toFixed(2)}</span>
                    </div>
                </div>

                {/* Deductions */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <Calculator className="h-5 w-5 mr-2 text-red-600" />
                        Deductions
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Provident Fund</label>
                            <input type="number" name="pfDeduction" value={formData.pfDeduction} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">ESI</label>
                            <input type="number" name="esiDeduction" value={formData.esiDeduction} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">TDS (Tax)</label>
                            <input type="number" name="tds" value={formData.tds} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Professional Tax</label>
                            <input type="number" name="professionalTax" value={formData.professionalTax} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Loan Repayment</label>
                            <input type="number" name="loanDeduction" value={formData.loanDeduction} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Other</label>
                            <input type="number" name="otherDeductions" value={formData.otherDeductions} onChange={handleChange} className="w-full p-2 border rounded" min="0" />
                        </div>
                    </div>
                    <div className="mt-4 pt-4 border-t flex justify-between items-center bg-red-50 p-3 rounded-lg">
                        <span className="font-semibold text-gray-700">Total Deductions</span>
                        <span className="font-bold text-red-700">${deductions.toFixed(2)}</span>
                    </div>
                </div>

                {/* Net Salary & Submit */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Remarks / Notes</label>
                        <textarea
                            name="remarks"
                            value={formData.remarks}
                            onChange={handleChange}
                            rows="2"
                            className="w-full p-2 border rounded-lg"
                            placeholder="Reason for manual entry..."
                        />
                    </div>

                    <div className="flex items-center justify-between mb-8 p-4 bg-gray-50 rounded-2xl border border-gray-200">
                        <span className="text-xl font-bold text-gray-800">Net Salary Payable</span>
                        <span className="text-3xl font-bold text-blue-600">${net.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-end space-x-4">
                        <button
                            type="button"
                            onClick={() => navigate('/payroll')}
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting || !formData.employeeId}
                            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                        >
                            <Save className="h-5 w-5 mr-2" />
                            {submitting ? 'Saving...' : 'Save Payroll Record'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default PayrollForm;
