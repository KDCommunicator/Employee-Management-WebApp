
const LoadingSpinner = ({
    size = 'md',
    color = 'primary',
    fullScreen = false,
    message = '',
    showText = false
}) => {
    const sizeClasses = {
        xs: 'h-4 w-4',
        sm: 'h-6 w-6',
        md: 'h-8 w-8',
        lg: 'h-12 w-12',
        xl: 'h-16 w-16'
    };

    const colorClasses = {
        primary: 'border-blue-600',
        secondary: 'border-gray-600',
        white: 'border-white',
        green: 'border-green-600',
        red: 'border-red-600',
        yellow: 'border-yellow-600',
        purple: 'border-purple-600'
    };

    const spinner = (
        <div className="flex flex-col items-center justify-center">
            <div className={`animate-spin rounded-full border-2 border-t-transparent ${sizeClasses[size]} ${colorClasses[color]}`}></div>
            {showText && (
                <p className="mt-3 text-sm text-gray-600">{message || 'Loading...'}</p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div className="fixed inset-0 bg-white bg-opacity-80 z-50 flex items-center justify-center">
                {spinner}
            </div>
        );
    }

    return spinner;
};

// Additional loading components
export const PageLoader = () => (
    <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" showText message="Loading application..." />
    </div>
);

export const ContentLoader = () => (
    <div className="p-8 flex items-center justify-center">
        <LoadingSpinner size="md" showText message="Loading content..." />
    </div>
);

export const TableLoader = () => (
    <div className="p-12 flex items-center justify-center">
        <LoadingSpinner size="sm" showText message="Loading data..." />
    </div>
);

export const ButtonLoader = ({ text = 'Loading...' }) => (
    <div className="inline-flex items-center">
        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
        <span>{text}</span>
    </div>
);

// Skeleton Loaders
export const SkeletonCard = () => (
    <div className="bg-white rounded-2xl shadow-sm p-6 animate-pulse">
        <div className="flex items-center space-x-4">
            <div className="h-12 w-12 bg-gray-200 rounded-full"></div>
            <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
        </div>
        <div className="mt-6 space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
            <div className="h-3 bg-gray-200 rounded w-4/6"></div>
        </div>
    </div>
);

export const SkeletonTable = ({ rows = 5, columns = 6 }) => (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b">
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
        </div>
        <div className="p-6">
            <div className="space-y-4">
                {/* Header */}
                <div className="grid grid-cols-6 gap-4 mb-4">
                    {Array.from({ length: columns }).map((_, i) => (
                        <div key={i} className="h-4 bg-gray-200 rounded"></div>
                    ))}
                </div>
                {/* Rows */}
                {Array.from({ length: rows }).map((_, rowIndex) => (
                    <div key={rowIndex} className="grid grid-cols-6 gap-4 py-3 border-b">
                        {Array.from({ length: columns }).map((_, colIndex) => (
                            <div key={colIndex} className="h-4 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    </div>
);

export const SkeletonForm = () => (
    <div className="bg-white rounded-2xl shadow-sm p-6 animate-pulse">
        <div className="space-y-6">
            <div>
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
            </div>
            <div>
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
            </div>
            <div>
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-24 bg-gray-200 rounded"></div>
            </div>
            <div className="flex justify-end space-x-3 pt-4">
                <div className="h-10 bg-gray-200 rounded w-24"></div>
                <div className="h-10 bg-gray-200 rounded w-24"></div>
            </div>
        </div>
    </div>
);

export default LoadingSpinner;