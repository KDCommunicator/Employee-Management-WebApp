import { AlertCircle, Eye, EyeOff, Lock, LogIn, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import useForm from "../../hooks/useForm";

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, loading: authLoading } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [showForgotNotice, setShowForgotNotice] = useState(false);
    const [error, setError] = useState('');

    const from = location.state?.from?.pathname || '/dashboard';

    const { values, errors, handleChange, handleBlur, validateForm } = useForm({
        email: '',
        password: ''
    }, {
        email: [
            { required: true, message: 'Email is required' },
            { email: true, message: 'Please enter a valid email' }
        ],
        password: [
            { required: true, message: 'Password is required' },
            { minLength: 6, message: 'Password must be at least 6 characters' }
        ]
    });

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        try {
            const response = await login(values.email, values.password);
            const userRole = response.data.user.role;

            // Redirect based on role
            if (userRole === 'ADMIN') {
                navigate(from, { replace: true });
            } else {
                // For non-admins, redirect to tasks/employee dashboard
                // If they tried to access a protected page, 'from' might be set, 
                // but we might want to override if it's an admin page.
                // For safety, force tasks/profile for now if generic login
                navigate('/tasks', { replace: true });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4 transition-colors duration-500">
            <div className="max-w-md w-full">
                {/* Logo/Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center h-16 w-16 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-600/20">
                        <LogIn className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2 transition-colors">Welcome Back</h1>
                    <p className="text-gray-600 dark:text-slate-400">Sign in to your employee management account</p>
                </div>

                {/* Login Form */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 border border-transparent dark:border-slate-800 transition-all duration-300">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-lg flex items-start">
                            <AlertCircle className="h-5 w-5 text-red-500 dark:text-red-400 mr-3 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                                Email Address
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
                                    placeholder="you@company.com"
                                    disabled={authLoading}
                                />
                            </div>
                            {errors.email && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">
                                    Password
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setShowForgotNotice(true)}
                                    className="text-sm text-blue-600 dark:text-blue-400 font-bold hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                                >
                                    Forgot password?
                                </button>
                            </div>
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
                        </div>

                        {/* Remember Me */}
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="remember"
                                className="h-4 w-4 text-blue-600 border-gray-300 dark:border-slate-700 dark:bg-slate-800 rounded focus:ring-blue-500"
                                disabled={authLoading}
                            />
                            <label htmlFor="remember" className="ml-2 text-sm text-gray-700 dark:text-slate-300">
                                Remember me
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={authLoading}
                            className="w-full py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                            {authLoading ? (
                                <>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    <LogIn className="h-5 w-5 mr-2" />
                                    Sign In
                                </>
                            )}
                        </button>
                    </form>

                </div>

                {/* Footer */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-500 dark:text-slate-500">
                        By signing in, you agree to our{' '}
                        <Link to="/terms" className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                            Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link to="/privacy" className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                            Privacy Policy
                        </Link>
                    </p>
                </div>
            </div>

            {/* Contact Admin Notice Modal */}
            {showForgotNotice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl max-w-sm w-full p-8 border border-transparent dark:border-slate-800 animate-in zoom-in-95 duration-300">
                        <div className="text-center">
                            <div className="inline-flex items-center justify-center h-16 w-16 bg-blue-50 dark:bg-blue-900/20 rounded-2xl mb-6">
                                <Lock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-3 text-pretty">Reset Password</h3>
                            <p className="text-gray-600 dark:text-slate-400 mb-8 text-pretty leading-relaxed">
                                For security reasons, password resets must be handled by an administrator. Please contact your <span className="font-bold text-gray-800 dark:text-white">HR department</span> or <span className="font-bold text-gray-800 dark:text-white">IT support</span> to reset your credentials.
                            </p>
                            <button
                                onClick={() => setShowForgotNotice(false)}
                                className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all active:scale-[0.98] shadow-lg shadow-blue-600/20"
                            >
                                Got it
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Login;