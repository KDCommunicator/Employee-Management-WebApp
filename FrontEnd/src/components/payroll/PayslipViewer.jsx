import { Building, Calendar, DollarSign, Download, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { payrollAPI } from '../../api/payroll';

const PayslipViewer = () => {
    const { id } = useParams();
    const [payslip, setPayslip] = useState(null);
    const [employee, setEmployee] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPayslipData();
    }, [id]);

    const fetchPayslipData = async () => {
        try {
            setLoading(true);
            // Fetch payroll data
            const payrollData = await payrollAPI.getById(id);
            setPayslip(payrollData);

            // Fetch employee data
            if (payrollData.employeeId) {
                try {
                    const employeeData = await employeesAPI.getByEmployeeId(payrollData.employeeId);
                    setEmployee(employeeData);
                } catch (err) {
                    console.error('Error fetching employee for payslip:', err);
                }
            }
        } catch (error) {
            console.error('Error fetching payslip data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(amount || 0);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const handlePrint = () => {
        window.print();
    };

    const handleDownload = async () => {
        try {
            const response = await payrollAPI.generatePayslip(id);
            // In a real app, this would download a PDF
            alert('Payslip download started');
        } catch (error) {
            console.error('Error downloading payslip:', error);
            alert('Failed to download payslip');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!payslip) {
        return (
            <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-700 mb-2">Payslip not found</h3>
                <p className="text-gray-500">The requested payslip does not exist.</p>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Payslip</h1>
                    <p className="text-gray-600">Salary slip for {employee ? `${employee.firstName} ${employee.lastName}` : 'Employee'}</p>
                </div>
                <div className="flex space-x-3 mt-4 md:mt-0">
                    <button
                        onClick={handleDownload}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF
                    </button>
                </div>
            </div>

            {/* Payslip Card */}
            <div className="bg-white rounded-2xl shadow-lg p-8 mb-6 border">
                {/* Company Header */}
                <div className="text-center mb-8 border-b pb-6">
                    <div className="flex items-center justify-center mb-4">
                        <div className="h-12 w-12 bg-blue-600 rounded-lg flex items-center justify-center">
                            <DollarSign className="h-8 w-8 text-white" />
                        </div>
                        <div className="ml-3">
                            <h2 className="text-2xl font-bold text-gray-800">EmployeeHub Inc.</h2>
                            <p className="text-gray-600">123 Business Street, Suite 100</p>
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800">PAYSLIP</h1>
                    <p className="text-gray-600 mt-2">Salary Payment Advice</p>
                </div>

                {/* Employee and Pay Period Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                    {/* Employee Info */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <User className="h-5 w-5 mr-2 text-blue-600" />
                            Employee Information
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Employee ID:</span>
                                <span className="font-medium">{employee?.employeeId}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Name:</span>
                                <span className="font-medium">
                                    {employee ? `${employee.firstName} ${employee.lastName}` : 'N/A'}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Department:</span>
                                <span className="font-medium">{employee?.department}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Designation:</span>
                                <span className="font-medium">{employee?.jobTitle}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Bank Account:</span>
                                <span className="font-medium">
                                    {employee?.bankAccountNumber ? `****${employee.bankAccountNumber.slice(-4)}` : 'N/A'}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Pay Period Info */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Calendar className="h-5 w-5 mr-2 text-blue-600" />
                            Payment Information
                        </h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Pay Period:</span>
                                <span className="font-medium">{payslip.payMonth}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Payment Date:</span>
                                <span className="font-medium">{formatDate(payslip.paymentDate)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Payroll ID:</span>
                                <span className="font-medium">{payslip.payrollId}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Payment Mode:</span>
                                <span className="font-medium">{payslip.paymentMode || 'Bank Transfer'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Status:</span>
                                <span className={`font-medium ${payslip.payrollStatus === 'PAID' ? 'text-green-600' :
                                    payslip.payrollStatus === 'PENDING' ? 'text-yellow-600' : 'text-red-600'
                                    }`}>
                                    {payslip.payrollStatus}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Attendance Summary */}
                <div className="mb-8">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                        <Building className="h-5 w-5 mr-2 text-blue-600" />
                        Attendance Summary
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <div className="text-sm text-gray-600">Working Days</div>
                            <div className="text-xl font-bold">{payslip.totalWorkingDays || 22}</div>
                        </div>
                        <div className="bg-green-50 p-4 rounded-lg">
                            <div className="text-sm text-gray-600">Present Days</div>
                            <div className="text-xl font-bold">{payslip.presentDays || 20}</div>
                        </div>
                        <div className="bg-red-50 p-4 rounded-lg">
                            <div className="text-sm text-gray-600">Absent Days</div>
                            <div className="text-xl font-bold">{payslip.absentDays || 2}</div>
                        </div>
                        <div className="bg-purple-50 p-4 rounded-lg">
                            <div className="text-sm text-gray-600">Overtime Days</div>
                            <div className="text-xl font-bold">{payslip.overtimeDays || 0}</div>
                        </div>
                    </div>
                </div>

                {/* Earnings and Deductions */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    {/* Earnings */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Earnings</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Basic Salary</span>
                                <span className="font-medium">{formatCurrency(payslip.basicSalary)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">House Rent Allowance (HRA)</span>
                                <span className="font-medium">{formatCurrency(payslip.hra)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Special Allowance</span>
                                <span className="font-medium">{formatCurrency(payslip.specialAllowance)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Overtime Pay</span>
                                <span className="font-medium">{formatCurrency(payslip.overtimePay)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Bonus</span>
                                <span className="font-medium">{formatCurrency(payslip.bonus)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Other Allowances</span>
                                <span className="font-medium">{formatCurrency(payslip.otherAllowances)}</span>
                            </div>
                            <div className="pt-3 border-t">
                                <div className="flex justify-between text-lg font-semibold">
                                    <span>Total Earnings</span>
                                    <span className="text-green-600">{formatCurrency(payslip.totalEarnings)}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Deductions */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Deductions</h3>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-gray-600">Provident Fund (PF)</span>
                                <span className="font-medium">{formatCurrency(payslip.pfDeduction)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Employee State Insurance (ESI)</span>
                                <span className="font-medium">{formatCurrency(payslip.esiDeduction)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Tax Deducted at Source (TDS)</span>
                                <span className="font-medium">{formatCurrency(payslip.tds)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Professional Tax</span>
                                <span className="font-medium">{formatCurrency(payslip.professionalTax)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Loan Deductions</span>
                                <span className="font-medium">{formatCurrency(payslip.loanDeduction)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-600">Other Deductions</span>
                                <span className="font-medium">{formatCurrency(payslip.otherDeductions)}</span>
                            </div>
                            <div className="pt-3 border-t">
                                <div className="flex justify-between text-lg font-semibold">
                                    <span>Total Deductions</span>
                                    <span className="text-red-600">{formatCurrency(payslip.totalDeductions)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Net Salary */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                        <div>
                            <h4 className="text-lg font-semibold text-gray-800">Net Salary Payable</h4>
                            <p className="text-gray-600">Amount to be credited to bank account</p>
                        </div>
                        <div className="mt-4 md:mt-0 text-center md:text-right">
                            <div className="text-3xl font-bold text-blue-600">
                                {formatCurrency(payslip.netSalary)}
                            </div>
                            <div className="text-sm text-gray-600">
                                In words: {numberToWords(payslip.netSalary || 0)} Dollars
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t text-center text-gray-500 text-sm">
                    <p>This is a computer-generated document. No signature required.</p>
                    <p className="mt-1">For any queries, contact HR Department at hr@employeehub.com</p>
                </div>
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h3 className="font-semibold text-gray-800 mb-3">Tax Information</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Taxable Income:</span>
                            <span>{formatCurrency(payslip.grossSalary)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Tax Paid:</span>
                            <span>{formatCurrency(payslip.tds)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Tax Regime:</span>
                            <span>New Regime</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h3 className="font-semibold text-gray-800 mb-3">Leave Balance</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Earned Leave:</span>
                            <span>12 days</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Sick Leave:</span>
                            <span>8 days</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Casual Leave:</span>
                            <span>10 days</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <h3 className="font-semibold text-gray-800 mb-3">Year-to-Date</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Total Earnings:</span>
                            <span>{formatCurrency((payslip.totalEarnings || 0) * 12)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Total Tax Paid:</span>
                            <span>{formatCurrency((payslip.tds || 0) * 12)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Total PF:</span>
                            <span>{formatCurrency((payslip.pfDeduction || 0) * 12)}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Helper function to convert number to words
const numberToWords = (num) => {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];

    const convertLessThan1000 = (n) => {
        if (n === 0) return '';
        if (n < 10) return ones[n];
        if (n < 20) return teens[n - 10];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '');
        return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + convertLessThan1000(n % 100) : '');
    };

    const numInt = Math.floor(num);
    if (numInt === 0) return 'Zero';

    const thousands = Math.floor(numInt / 1000);
    const remainder = numInt % 1000;

    let result = '';
    if (thousands > 0) {
        result += convertLessThan1000(thousands) + ' Thousand';
    }
    if (remainder > 0) {
        if (result !== '') result += ' ';
        result += convertLessThan1000(remainder);
    }

    return result;
};

export default PayslipViewer;