import {
    Building,
    Calendar,
    Edit,
    ExternalLink,
    Eye,
    Mail,
    MapPin,
    MoreVertical,
    Phone,
    Trash2
} from 'lucide-react';
import { Link } from 'react-router-dom';

const EmployeeCard = ({
    employee,
    showActions = true,
    variant = 'grid',
    onDelete,
    onViewDetails,
    onEdit
}) => {
    if (!employee) return null;

    // Status color mapping
    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'ACTIVE':
                return { bg: 'bg-green-100', text: 'text-green-800', dot: 'bg-green-500' };
            case 'INACTIVE':
                return { bg: 'bg-red-100', text: 'text-red-800', dot: 'bg-red-500' };
            case 'ON_LEAVE':
                return { bg: 'bg-yellow-100', text: 'text-yellow-800', dot: 'bg-yellow-500' };
            case 'TERMINATED':
                return { bg: 'bg-gray-100', text: 'text-gray-800', dot: 'bg-gray-500' };
            default:
                return { bg: 'bg-gray-100', text: 'text-gray-800', dot: 'bg-gray-500' };
        }
    };

    // Employment type mapping
    const getEmploymentType = (type) => {
        switch (type?.toUpperCase()) {
            case 'FULL_TIME':
                return 'Full-time';
            case 'PART_TIME':
                return 'Part-time';
            case 'CONTRACT':
                return 'Contract';
            case 'INTERN':
                return 'Intern';
            case 'FREELANCE':
                return 'Freelance';
            default:
                return type || 'Full-time';
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    // Format currency
    const formatCurrency = (amount) => {
        if (!amount) return 'N/A';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const statusColors = getStatusColor(employee.status);

    if (variant === 'list') {
        return (
            <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
                <div className="p-6">
                    <div className="flex items-center justify-between">
                        {/* Employee Info */}
                        <div className="flex items-center flex-1">
                            <div className="relative">
                                <div className="h-14 w-14 bg-blue-100 rounded-full flex items-center justify-center">
                                    <span className="text-xl font-bold text-blue-600">
                                        {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                    </span>
                                </div>
                                <div className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${statusColors.dot}`}></div>
                            </div>

                            <div className="ml-4 flex-1">
                                <div className="flex items-center">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        {employee.firstName} {employee.lastName}
                                    </h3>
                                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${statusColors.bg} ${statusColors.text}`}>
                                        {employee.status}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600">ID: {employee.employeeId}</p>
                                <div className="flex items-center mt-1 space-x-4">
                                    {employee.email && (
                                        <div className="flex items-center text-sm text-gray-500">
                                            <Mail className="h-3 w-3 mr-1" />
                                            {employee.email}
                                        </div>
                                    )}
                                    {employee.phone && (
                                        <div className="flex items-center text-sm text-gray-500">
                                            <Phone className="h-3 w-3 mr-1" />
                                            {employee.phone}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Department & Position */}
                        <div className="text-right mr-8">
                            <div className="font-medium text-gray-800">{employee.department}</div>
                            <div className="text-sm text-gray-600">{employee.jobTitle}</div>
                            {employee.hireDate && (
                                <div className="text-xs text-gray-500 mt-1 flex items-center justify-end">
                                    <Calendar className="h-3 w-3 mr-1" />
                                    Since {formatDate(employee.hireDate)}
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        {showActions && (
                            <div className="flex items-center space-x-2">
                                <Link
                                    to={`/employees/${employee.employeeId}`}
                                    className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                                    title="View Details"
                                >
                                    <Eye className="h-5 w-5" />
                                </Link>
                                <Link
                                    to={`/employees/${employee.employeeId}/edit`}
                                    className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors duration-200"
                                    title="Edit"
                                >
                                    <Edit className="h-5 w-5" />
                                </Link>
                                <button
                                    onClick={() => onDelete && onDelete(employee.employeeId)}
                                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                    title="Delete"
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Default grid view
    return (
        <div className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
            {/* Card Header */}
            <div className="p-6 border-b border-gray-100">
                <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center">
                        <div className="relative">
                            <div className="h-16 w-16 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center">
                                <span className="text-2xl font-bold text-blue-600">
                                    {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                </span>
                            </div>
                            <div className={`absolute bottom-1 right-1 h-3 w-3 rounded-full border-2 border-white ${statusColors.dot}`}></div>
                        </div>
                        <div className="ml-4">
                            <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                                {employee.firstName} {employee.lastName}
                            </h3>
                            <p className="text-sm text-gray-600">ID: {employee.employeeId}</p>
                            <div className="flex items-center mt-1">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors.bg} ${statusColors.text}`}>
                                    {employee.status}
                                </span>
                                {employee.employmentType && (
                                    <span className="ml-2 px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                                        {getEmploymentType(employee.employmentType)}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {showActions && (
                        <div className="relative">
                            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                                <MoreVertical className="h-5 w-5" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Card Body */}
            <div className="p-6">
                <div className="space-y-4">
                    {/* Contact Info */}
                    <div className="space-y-3">
                        {employee.email && (
                            <div className="flex items-center text-gray-600">
                                <Mail className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
                                <span className="text-sm truncate">{employee.email}</span>
                            </div>
                        )}

                        {employee.phone && (
                            <div className="flex items-center text-gray-600">
                                <Phone className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
                                <span className="text-sm">{employee.phone}</span>
                            </div>
                        )}
                    </div>

                    {/* Work Info */}
                    <div className="space-y-3 pt-3 border-t border-gray-100">
                        <div className="flex items-center text-gray-700">
                            <Building className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
                            <div>
                                <div className="text-sm font-medium">{employee.department}</div>
                                <div className="text-xs text-gray-500">{employee.jobTitle}</div>
                            </div>
                        </div>

                        {employee.hireDate && (
                            <div className="flex items-center text-gray-600">
                                <Calendar className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
                                <div className="text-sm">Hired {formatDate(employee.hireDate)}</div>
                            </div>
                        )}

                        {employee.workLocation && (
                            <div className="flex items-center text-gray-600">
                                <MapPin className="h-4 w-4 mr-3 text-gray-400 flex-shrink-0" />
                                <div className="text-sm">{employee.workLocation}</div>
                            </div>
                        )}
                    </div>


                </div>

                {/* Actions Footer */}
                {showActions && (
                    <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100">
                        <div className="flex space-x-2">
                            <Link
                                to={`/employees/${employee.employeeId}`}
                                className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors duration-200"
                                title="View Details"
                            >
                                <Eye className="h-5 w-5" />
                            </Link>
                            <Link
                                to={`/employees/${employee.employeeId}/edit`}
                                className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-lg transition-colors duration-200"
                                title="Edit"
                            >
                                <Edit className="h-5 w-5" />
                            </Link>
                            <button
                                onClick={() => onDelete && onDelete(employee.employeeId)}
                                className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors duration-200"
                                title="Delete"
                            >
                                <Trash2 className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="flex items-center">
                            {employee.salary && (
                                <div className="text-sm font-medium text-gray-700">
                                    {formatCurrency(employee.salary)}
                                    <span className="text-xs text-gray-500">/year</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// Compact variant for small spaces
export const CompactEmployeeCard = ({ employee }) => {
    if (!employee) return null;

    const statusColors = getStatusColor(employee.status);

    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'ACTIVE':
                return { bg: 'bg-green-100', text: 'text-green-800', dot: 'bg-green-500' };
            default:
                return { bg: 'bg-gray-100', text: 'text-gray-800', dot: 'bg-gray-500' };
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-xs hover:shadow-sm transition-shadow duration-200 p-3">
            <div className="flex items-center">
                <div className="relative">
                    <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold text-blue-600">
                            {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                        </span>
                    </div>
                    <div className={`absolute bottom-0 right-0 h-2 w-2 rounded-full border border-white ${statusColors.dot}`}></div>
                </div>

                <div className="ml-3 flex-1 min-w-0">
                    <div className="flex items-center">
                        <h4 className="text-sm font-medium text-gray-800 truncate">
                            {employee.firstName} {employee.lastName}
                        </h4>
                        <span className={`ml-2 px-1.5 py-0.5 rounded-full text-xs ${statusColors.bg} ${statusColors.text}`}>
                            {employee.status?.charAt(0)}
                        </span>
                    </div>
                    <p className="text-xs text-gray-600 truncate">{employee.jobTitle}</p>
                    <p className="text-xs text-gray-500 truncate">{employee.department}</p>
                </div>

                <Link
                    to={`/employees/${employee.employeeId}`}
                    className="p-1 text-gray-400 hover:text-blue-600"
                >
                    <ExternalLink className="h-4 w-4" />
                </Link>
            </div>
        </div>
    );
};

// Badge variant for chips/tags
export const EmployeeBadge = ({ employee, onClick }) => {
    if (!employee) return null;

    return (
        <div
            onClick={onClick}
            className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 cursor-pointer transition-colors duration-200"
        >
            <div className="h-6 w-6 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                <span className="text-xs font-bold text-blue-600">
                    {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                </span>
            </div>
            <span className="text-sm font-medium">
                {employee.firstName} {employee.lastName}
            </span>
            <span className="ml-2 text-xs text-blue-500">#{employee.employeeId}</span>
        </div>
    );
};

export default EmployeeCard;