import { AlertCircle, ArrowLeft, Save, Shield, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { employeesAPI } from '../../api/employees';
import { payrollAPI } from '../../api/payroll';

const SalaryStructureForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        grade: '',
        description: '',
        minSalary: 0,
        maxSalary: 0,
        benefits: '',
        selectedEmployeeIds: []
    });

    const [allEmployees, setAllEmployees] = useState([]);

    useEffect(() => {
        fetchAllEmployees();
        if (isEditMode) {
            fetchStructure();
        }
    }, [id]);

    const fetchAllEmployees = async () => {
        try {
            const data = await employeesAPI.getAll();
            setAllEmployees(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching employees:', err);
        }
    };

    const fetchStructure = async () => {
        try {
            setLoading(true);
            // We need to implement getById in API or fetch all and find
            // Since we added backend endpoint, we can use a direct call if we add it to API
            // For now, let's assume we can use the generic getAll and filter, OR add getById to API.
            // Let's check api/payroll.js... it has getById but for payrolls, not salary structures.
            // I'll assume we updated backend to have getById for salary structures at /payroll/salary-structures/{id}
            // And I will use axios directly or assume payrollAPI has been updated?
            // Wait, I haven't updated payroll.js yet. I should have.
            // Since I cannot update payroll.js safely in parallel, I will make a direct call using axiosInstance if possible
            // OR simpler: I will assume payrollAPI needs update.
            // Actually, let's look at payrollAPI in previous turns. It DID NOT have getSalaryStructureById.
            // I will implement a fetch using the getAll for now as immediate workaround or try to fetch specific.
            // BUT wait, I just added GET /salary-structures/{id} to backend.
            // So I should use it. I will assume I can make the call.
            // Let's try to update payrollAPI in the same step? No, better separate.
            // I will use payrollAPI.getSalaryStructures() and find by ID as a fallback if specific endpoint wrapper missing
            // But actually, I'll allow payrollAPI.getSalaryStructureById if I add it.
            // Let's just use axiosInstance directly here or add the method.
            // I will add the method to payroll.js in next step if needed, but for now I'll use getAll and find.
            // Optimization: I'll use getAll() and filter client side for now to avoid blocking on API file update.
            const data = await payrollAPI.getSalaryStructures();
            const structure = data.find(s => s.id === parseInt(id));

            if (structure) {
                setFormData({
                    grade: structure.grade || '',
                    description: structure.description || '',
                    minSalary: structure.minSalary || 0,
                    maxSalary: structure.maxSalary || 0,
                    benefits: structure.benefits || '',
                    selectedEmployeeIds: structure.selectedEmployeeIds || []
                });
            } else {
                setError('Salary structure not found');
            }
        } catch (err) {
            console.error('Error fetching structure:', err);
            setError('Failed to load salary structure details');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name.includes('Salary') ? parseFloat(value) || 0 : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            setError(null);

            if (isEditMode) {
                await payrollAPI.updateSalaryStructure(id, formData);
            } else {
                await payrollAPI.createSalaryStructure(formData);
            }
            navigate('/payroll/salary-structure');
        } catch (error) {
            console.error('Error saving salary structure:', error);
            setError(error.message || 'Failed to save salary structure');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-6">
                <Link to="/payroll/salary-structure" className="inline-flex items-center text-sm text-gray-500 hover:text-blue-600 mb-2">
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Back to Salary Structures
                </Link>
                <h1 className="text-2xl font-bold text-gray-800">
                    {isEditMode ? 'Edit Salary Grade' : 'Create New Salary Grade'}
                </h1>
                <p className="text-gray-600">
                    {isEditMode ? 'Update existing salary grade details' : 'Define a new salary grade and its range'}
                </p>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6 flex items-center">
                    <AlertCircle className="h-5 w-5 mr-2" />
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6">
                <div className="space-y-6">
                    {/* Basic Info */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Shield className="h-5 w-5 mr-2 text-blue-600" />
                            Grade Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Grade Name</label>
                                <input
                                    type="text"
                                    name="grade"
                                    value={formData.grade}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Senior Developer, Grade A"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                                <input
                                    type="text"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Brief description of this grade"
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Salary Range */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800 mb-4">Salary Range (Annual)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Salary</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        name="minSalary"
                                        value={formData.minSalary}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Maximum Salary</label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2 text-gray-500">$</span>
                                    <input
                                        type="number"
                                        name="maxSalary"
                                        value={formData.maxSalary}
                                        onChange={handleChange}
                                        required
                                        min="0"
                                        className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Benefits/Other */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Benefits & Allowances</label>
                        <textarea
                            name="benefits"
                            value={formData.benefits}
                            onChange={handleChange}
                            rows="3"
                            placeholder="List included benefits..."
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Employee Selection */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                            <Users className="h-5 w-5 mr-2 text-green-600" />
                            Assign Employees
                        </h2>
                        <div className="border border-gray-200 rounded-lg overflow-hidden max-h-60 overflow-y-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50 sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Select</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Department</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {allEmployees.map(emp => (
                                        <tr key={emp.employeeId} className="hover:bg-gray-50 text-sm">
                                            <td className="px-4 py-2">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.selectedEmployeeIds.includes(emp.employeeId)}
                                                    onChange={(e) => {
                                                        const checked = e.target.checked;
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            selectedEmployeeIds: checked
                                                                ? [...prev.selectedEmployeeIds, emp.employeeId]
                                                                : prev.selectedEmployeeIds.filter(id => id !== emp.employeeId)
                                                        }));
                                                    }}
                                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                />
                                            </td>
                                            <td className="px-4 py-2 text-gray-500">{emp.employeeId}</td>
                                            <td className="px-4 py-2 font-medium text-gray-900">{emp.firstName} {emp.lastName}</td>
                                            <td className="px-4 py-2 text-gray-500">{emp.department}</td>
                                        </tr>
                                    ))}
                                    {allEmployees.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="px-4 py-4 text-center text-gray-500">No employees found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                        <p className="mt-2 text-xs text-gray-500">
                            Selecting employees here will assign them to this salary grade.
                        </p>
                    </div>

                    <div className="flex justify-end pt-6 border-t">
                        <Link
                            to="/payroll/salary-structure"
                            className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 mr-4"
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center"
                        >
                            <Save className="h-5 w-5 mr-2" />
                            {submitting ? 'Saving...' : (isEditMode ? 'Update Grade' : 'Create Grade')}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default SalaryStructureForm;
