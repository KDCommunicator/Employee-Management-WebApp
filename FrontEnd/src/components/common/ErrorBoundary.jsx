import { AlertTriangle, FileText, Home, Mail, RefreshCw } from 'lucide-react';
import { Component } from 'react';
import { Link } from 'react-router-dom';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = {
            hasError: false,
            error: null,
            errorInfo: null,
            showDetails: false
        };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({
            error: error,
            errorInfo: errorInfo
        });

        // Log error to analytics service
        console.error('Error caught by boundary:', error, errorInfo);

        // You can also send to your error tracking service
        // logErrorToService(error, errorInfo);
    }

    handleRefresh = () => {
        window.location.reload();
    };

    handleReset = () => {
        this.setState({
            hasError: false,
            error: null,
            errorInfo: null,
            showDetails: false
        });
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
                    <div className="max-w-2xl w-full">
                        <div className="bg-white rounded-2xl shadow-xl p-8">
                            {/* Error Icon */}
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center justify-center h-20 w-20 bg-red-100 rounded-full mb-4">
                                    <AlertTriangle className="h-10 w-10 text-red-600" />
                                </div>
                                <h1 className="text-3xl font-bold text-gray-800 mb-2">Oops! Something went wrong</h1>
                                <p className="text-gray-600">
                                    We apologize for the inconvenience. Our team has been notified.
                                </p>
                            </div>

                            {/* Error Details (Collapsible) */}
                            <div className="mb-8">
                                <button
                                    onClick={() => this.setState({ showDetails: !this.state.showDetails })}
                                    className="w-full p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200 flex items-center justify-between"
                                >
                                    <span className="font-medium text-gray-700">
                                        {this.state.showDetails ? 'Hide Error Details' : 'Show Error Details'}
                                    </span>
                                    <FileText className="h-5 w-5 text-gray-500" />
                                </button>

                                {this.state.showDetails && (
                                    <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                                        <h3 className="font-medium text-red-800 mb-2">Error Details:</h3>
                                        <pre className="text-sm text-red-700 overflow-auto max-h-48 p-3 bg-red-100 rounded">
                                            {this.state.error && this.state.error.toString()}
                                            {'\n\n'}
                                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                                        </pre>
                                        <p className="text-xs text-red-600 mt-2">
                                            Error ID: {Date.now()}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Action Buttons */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                                <button
                                    onClick={this.handleRefresh}
                                    className="p-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
                                >
                                    <RefreshCw className="h-5 w-5 mr-2" />
                                    Refresh Page
                                </button>

                                <Link
                                    to="/dashboard"
                                    onClick={this.handleReset}
                                    className="p-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 flex items-center justify-center"
                                >
                                    <Home className="h-5 w-5 mr-2" />
                                    Go to Dashboard
                                </Link>

                                <a
                                    href="mailto:support@employeehub.com?subject=Error Report"
                                    className="p-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors duration-200 flex items-center justify-center"
                                >
                                    <Mail className="h-5 w-5 mr-2" />
                                    Contact Support
                                </a>
                            </div>

                            {/* Quick Tips */}
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <h3 className="font-medium text-blue-800 mb-2">Troubleshooting Tips:</h3>
                                <ul className="text-sm text-blue-700 space-y-1">
                                    <li>• Check your internet connection</li>
                                    <li>• Clear your browser cache and cookies</li>
                                    <li>• Try using a different browser</li>
                                    <li>• Make sure you're using the latest browser version</li>
                                </ul>
                            </div>

                            {/* Support Information */}
                            <div className="mt-8 pt-8 border-t border-gray-200 text-center">
                                <p className="text-gray-600 mb-2">
                                    Need immediate assistance?
                                </p>
                                <div className="flex items-center justify-center space-x-4">
                                    <a
                                        href="tel:+15551234567"
                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        +1 (555) 123-4567
                                    </a>
                                    <span className="text-gray-300">|</span>
                                    <a
                                        href="mailto:support@employeehub.com"
                                        className="text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        support@employeehub.com
                                    </a>
                                </div>
                            </div>
                        </div>

                        {/* Additional Help */}
                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-500">
                                Still experiencing issues? Check our{' '}
                                <Link to="/help" className="text-blue-600 hover:text-blue-800">
                                    Help Center
                                </Link>{' '}
                                or{' '}
                                <Link to="/status" className="text-blue-600 hover:text-blue-800">
                                    System Status
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

// Error Fallback Component for specific routes
export const ErrorFallback = ({ error, resetErrorBoundary }) => {
    return (
        <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-center">
                <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-gray-800 mb-2">Something went wrong</h2>
                <p className="text-gray-600 mb-4">{error.message}</p>
                <button
                    onClick={resetErrorBoundary}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                    Try again
                </button>
            </div>
        </div>
    );
};

// Network Error Component
export const NetworkError = ({ onRetry }) => (
    <div className="text-center py-12">
        <div className="inline-flex items-center justify-center h-16 w-16 bg-red-100 rounded-full mb-4">
            <AlertTriangle className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Network Error</h3>
        <p className="text-gray-600 mb-6">Unable to connect to the server. Please check your connection.</p>
        <button
            onClick={onRetry}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center mx-auto"
        >
            <RefreshCw className="h-4 w-4 mr-2" />
            Retry Connection
        </button>
    </div>
);

// Not Found Component
export const NotFound = ({ title = "Page Not Found", message = "The page you're looking for doesn't exist or has been moved." }) => (
    <div className="text-center py-12">
        <div className="inline-flex items-center justify-center h-16 w-16 bg-gray-100 rounded-full mb-4">
            <AlertTriangle className="h-8 w-8 text-gray-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        <Link
            to="/dashboard"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 inline-flex items-center"
        >
            <Home className="h-4 w-4 mr-2" />
            Go to Dashboard
        </Link>
    </div>
);

// Access Denied Component
export const AccessDenied = () => (
    <div className="text-center py-12">
        <div className="inline-flex items-center justify-center h-16 w-16 bg-yellow-100 rounded-full mb-4">
            <AlertTriangle className="h-8 w-8 text-yellow-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">Access Denied</h3>
        <p className="text-gray-600 mb-6">You don't have permission to access this page.</p>
        <Link
            to="/dashboard"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 inline-flex items-center"
        >
            <Home className="h-4 w-4 mr-2" />
            Go to Dashboard
        </Link>
    </div>
);

export default ErrorBoundary;