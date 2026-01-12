import { Award, Calendar, CheckCircle, Download, ExternalLink, Search, Shield, TrendingUp } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { trainingAPI } from '../../api/training';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';

const Certifications = () => {
    const { user } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('all');
    const [certifications, setCertifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCertifications = useCallback(async () => {
        if (!user || (!user.employeeId && !user.id)) return;

        try {
            setLoading(true);
            const learnerId = user.employeeId || user.id;
            const data = await trainingAPI.getCertifications(learnerId);
            setCertifications(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching certifications:', err);
            setError('Failed to load your certifications.');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchCertifications();
    }, [fetchCertifications]);

    const stats = [
        { label: 'Active Certificates', value: certifications.length, icon: Award, color: 'blue' },
        { label: 'Total Earned', value: certifications.length, icon: CheckCircle, color: 'green' },
        { label: 'Expiry Soon', value: 0, icon: Calendar, color: 'yellow' },
        { label: 'Skills Verified', value: certifications.length * 3, icon: TrendingUp, color: 'purple' },
    ];

    const getStatusBadge = (status) => {
        const config = {
            'active': { color: 'bg-green-100 text-green-800', label: 'Active' },
            'expiring': { color: 'bg-yellow-100 text-yellow-800', label: 'Expiring Soon' },
            'expired': { color: 'bg-red-100 text-red-800', label: 'Expired' },
            'pending': { color: 'bg-gray-100 text-gray-800', label: 'Pending' },
        };
        // Normalize status for TrainingParticipant where it's usually boolean certificateIssued
        const displayStatus = status === true || status === 'true' ? 'active' : 'pending';
        return (
            <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${config[displayStatus]?.color || 'bg-gray-100 text-gray-800'}`}>
                {config[displayStatus]?.label || displayStatus}
            </span>
        );
    };

    const filteredCertifications = certifications.filter(cert => {
        const matchesSearch = (cert.employeeName && cert.employeeName.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (cert.department && cert.department.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (cert.trainingId && cert.trainingId.toString().includes(searchTerm));
        const matchesStatus = selectedStatus === 'all' ||
            (selectedStatus === 'active' && cert.certificateIssued) ||
            (selectedStatus === 'pending' && !cert.certificateIssued);
        return matchesSearch && matchesStatus;
    });

    if (loading) return <div className="flex justify-center py-12"><LoadingSpinner /></div>;
    if (error) return <div className="p-4 bg-red-50 text-red-600 rounded-lg">{error}</div>;

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">Certifications</h1>
                <p className="text-gray-600">Manage and track your professional certifications</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className="bg-white rounded-2xl shadow-sm p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                                    <Icon className={`h-6 w-6 text-${stat.color}-600`} />
                                </div>
                                <TrendingUp className="h-5 w-5 text-green-500" />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                                <p className="text-sm text-gray-600">{stat.label}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            <Search className="h-4 w-4 inline mr-1" />
                            Search Certifications
                        </label>
                        <input
                            type="text"
                            placeholder="Search by name or department..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full md:w-48 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="all">All Status</option>
                            <option value="active">Active</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>

                    <div className="flex items-end">
                        <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
                            <Award className="h-4 w-4 mr-2" />
                            Verify Certification
                        </button>
                    </div>
                </div>
            </div>

            {/* Results Count */}
            <div className="mb-4">
                <p className="text-gray-600">
                    Showing <span className="font-semibold">{filteredCertifications.length}</span> of{' '}
                    <span className="font-semibold">{certifications.length}</span> certifications
                </p>
            </div>

            {/* Certifications Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCertifications.map((cert) => (
                    <div key={cert.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        Training ID: {cert.trainingId}
                                    </h3>
                                    <p className="text-sm text-gray-500">Issued by {cert.department}</p>
                                </div>
                                <Award className="h-8 w-8 text-yellow-500" />
                            </div>

                            {/* Status & ID */}
                            <div className="flex items-center justify-between mb-4">
                                {getStatusBadge(cert.certificateIssued)}
                                <span className="text-sm text-gray-500 font-mono">
                                    ID: CERT-{cert.id}
                                </span>
                            </div>

                            {/* Dates */}
                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Issued Date:</span>
                                    <span className="font-medium">
                                        {cert.updatedAt ? new Date(cert.updatedAt).toLocaleDateString() : 'N/A'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Expires:</span>
                                    <span className="font-medium text-green-600">Never expires</span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                                <div className="flex space-x-2">
                                    {cert.certificatePath && (
                                        <a
                                            href={cert.certificatePath}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center"
                                        >
                                            <ExternalLink className="h-4 w-4 mr-1" />
                                            View
                                        </a>
                                    )}
                                    <button className="text-sm text-gray-600 hover:text-gray-800 font-medium flex items-center">
                                        <Download className="h-4 w-4 mr-1" />
                                        Download
                                    </button>
                                </div>
                                <span className="text-xs text-gray-500 capitalize">{cert.jobTitle}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {filteredCertifications.length === 0 && (
                <div className="text-center py-12">
                    <Award className="h-16 w-16 text-gray-400 mx-auto mb-3" />
                    <h3 className="text-lg font-medium text-gray-700 mb-2">No certifications found</h3>
                    <p className="text-gray-500">You don't have any certifications issued yet.</p>
                </div>
            )}

            {/* Important Information */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
                <div className="flex items-start">
                    <div className="p-3 bg-blue-100 rounded-lg mr-4">
                        <Shield className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-blue-800 mb-2">Certification Management Tips</h3>
                        <ul className="text-blue-700 space-y-1">
                            <li>• Keep digital copies of all certificates in a secure location</li>
                            <li>• Verified certifications appear automatically in your profile</li>
                            <li>• Contact HR if you are missing a certification from a completed course</li>
                            <li>• Certifications are issued upon successful completion of training programs</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Certifications;