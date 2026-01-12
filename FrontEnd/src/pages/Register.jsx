import { AlertCircle, Briefcase, Building, Eye, EyeOff, Lock, Mail, User, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import useForm from '../hooks/useForm';

const Register = () => {
    const navigate = useNavigate();
    const { register, loading: authLoading } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');

    const { values, errors, handleChange, handleBlur, validateForm } = useForm({
        firstName: '',
        lastName: '',
        email: '',
        employeeId: '',
        department: '',
        position: '',
        password: '',
        confirmPassword: '',
        agreeTerms: false
    }, {
        firstName: [
            { required: true, message: 'First name is required' },
            { minLength: 2, message: 'First name must be at least 2 characters' }
        ],
        lastName: [
            { required: true, message: 'Last name is required' },
            { minLength: 2, message: 'Last name must be at least 2 characters' }
        ],
        email: [
            { required: true, message: 'Email is required' },
            { email: true, message: 'Please enter a valid email' }
        ],
        employeeId: [
            { required: true, message: 'Employee ID is required' }
        ],
        department: [
            { required: true, message: 'Department is required' }
        ],
        position: [
            { required: true, message: 'Position is required' }
        ],
        password: [
            { required: true, message: 'Password is required' },
            { minLength: 8, message: 'Password must be at least 8 characters' },
            {
                pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: 'Password must contain uppercase, lowercase and numbers'
            }
        ],
        confirmPassword: [
            { required: true, message: 'Please confirm your password' }
        ],
        agreeTerms: [
            { required: true, message: 'You must agree to the terms' }
        ]
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Custom validation for password match
        if (values.password !== values.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
            return;
        }

        if (!validateForm()) {
            return;
        }

        try {
            const registrationData = {
                firstName: values.firstName,
                lastName: values.lastName,
                email: values.email,
                employeeId: values.employeeId,
                department: values.department,
                position: values.position,
                password: values.password
            };

            await register(registrationData);
            navigate('/dashboard', { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please try again.');
        }
    };

    const departments = [
        'Engineering',
        'Sales',
        'Marketing',
        'Human Resources',
        'Finance',
        'Operations',
        'IT',
        'Customer Support',
        'Product',
        'Design'
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4 transition-colors duration-500">
            <div className="max-w-2xl w-full">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center h-16 w-16 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-600/20">
                        <UserPlus className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 transition-colors">Create Account</h1>
                    <p className="text-gray-600 dark:text-slate-400">Join our employee management system</p>
                </div>

                {/* Registration Form */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 border border-transparent dark:border-slate-800 transition-all duration-300">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg flex items-start">
                            <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400 mr-3 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Personal Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    First Name *
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 dark:text-slate-500" />
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={values.firstName}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.firstName ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                            }`}
                                        placeholder="John"
                                        disabled={authLoading}
                                    />
                                </div>
                                {errors.firstName && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.firstName}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    Last Name *
                                </label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 dark:text-slate-500" />
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={values.lastName}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.lastName ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                            }`}
                                        placeholder="Doe"
                                        disabled={authLoading}
                                    />
                                </div>
                                {errors.lastName && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.lastName}</p>
                                )}
                            </div>
                        </div>

                        {/* Employee Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    Employee ID *
                                </label>
                                <input
                                    type="text"
                                    name="employeeId"
                                    value={values.employeeId}
                                    onChange={handleChange}
                                    onBlur={handleBlur}
                                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.employeeId ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                        }`}
                                    placeholder="EMP00123"
                                    disabled={authLoading}
                                />
                                {errors.employeeId && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.employeeId}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    Email Address *
                                </label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 dark:text-slate-500" />
                                    <input
                                        type="email"
                                        name="email"
                                        value={values.email}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.email ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                            }`}
                                        placeholder="john.doe@company.com"
                                        disabled={authLoading}
                                    />
                                </div>
                                {errors.email && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
                                )}
                            </div>
                        </div>

                        {/* Department and Position */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    Department *
                                </label>
                                <div className="relative">
                                    <Building className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 dark:text-slate-500" />
                                    <select
                                        name="department"
                                        value={values.department}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.department ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                            }`}
                                        disabled={authLoading}
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map(dept => (
                                            <option key={dept} value={dept}>
                                                {dept}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                {errors.department && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.department}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    Position *
                                </label>
                                <div className="relative">
                                    <Briefcase className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 dark:text-slate-500" />
                                    <input
                                        type="text"
                                        name="position"
                                        value={values.position}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.position ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                            }`}
                                        placeholder="Software Engineer"
                                        disabled={authLoading}
                                    />
                                </div>
                                {errors.position && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.position}</p>
                                )}
                            </div>
                        </div>

                        {/* Password */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    Password *
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 dark:text-slate-500" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={values.password}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.password ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                            }`}
                                        placeholder="••••••••"
                                        disabled={authLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300"
                                        disabled={authLoading}
                                    >
                                        {showPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.password}</p>
                                )}
                                <p className="mt-2 text-xs text-gray-500 dark:text-slate-500">
                                    Must be at least 8 characters with uppercase, lowercase and numbers
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                    Confirm Password *
                                </label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3.5 h-5 w-5 text-gray-400 dark:text-slate-500" />
                                    <input
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        name="confirmPassword"
                                        value={values.confirmPassword}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 ${errors.confirmPassword ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-slate-700'
                                            }`}
                                        placeholder="••••••••"
                                        disabled={authLoading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-3.5 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300"
                                        disabled={authLoading}
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-5 w-5" />
                                        ) : (
                                            <Eye className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.confirmPassword}</p>
                                )}
                            </div>
                        </div>

                        {/* Terms Agreement */}
                        <div className="flex items-start">
                            <input
                                type="checkbox"
                                id="agreeTerms"
                                name="agreeTerms"
                                checked={values.agreeTerms}
                                onChange={handleChange}
                                className="h-4 w-4 text-blue-600 border-gray-300 dark:border-slate-700 dark:bg-slate-800 rounded focus:ring-blue-500 mt-1"
                                disabled={authLoading}
                            />
                            <label htmlFor="agreeTerms" className="ml-2 text-sm text-gray-700 dark:text-slate-300">
                                I agree to the{' '}
                                <Link to="/terms" className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                                    Terms of Service
                                </Link>{' '}
                                and{' '}
                                <Link to="/privacy" className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                                    Privacy Policy
                                </Link>
                                *
                            </label>
                        </div>
                        {errors.agreeTerms && (
                            <p className="text-sm text-red-600">{errors.agreeTerms}</p>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={authLoading}
                            className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {authLoading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    <UserPlus className="h-5 w-5 mr-2" />
                                    Create Account
                                </>
                            )}
                        </button>
                    </form>

                    {/* Sign In Link */}
                    <div className="mt-8 text-center">
                        <p className="text-gray-600 dark:text-slate-400">
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                className="text-blue-600 dark:text-blue-400 font-medium hover:text-blue-800 dark:hover:text-blue-300"
                            >
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-500 dark:text-slate-500">
                        This registration is for employees only. Contact HR for assistance.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;