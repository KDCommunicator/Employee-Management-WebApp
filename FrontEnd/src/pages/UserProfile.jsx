import { Award, Briefcase, Calendar, Edit, Mail, MapPin, Phone, Shield, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { employeesAPI } from '../api/employees';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../hooks/useAuth';

const UserProfile = () => {
    const { user, updateProfile: updateAuthProfile } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [userData, setUserData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || '',
        position: '',
        department: user?.department || '',
        phone: '',
        joinDate: '',
        location: '',
        employeeId: user?.employeeId || '',
        manager: '',
        skills: [],
        certifications: [],
        avatar: null
    });

    const [editForm, setEditForm] = useState({ ...userData });

    useEffect(() => {
        if (user) {
            // Update basic info from auth context immediately
            const initialData = {
                ...userData,
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                department: user.department || '',
                employeeId: user.employeeId || '',
            };
            setUserData(prev => ({ ...prev, ...initialData }));
            setEditForm(prev => ({ ...prev, ...initialData }));

            if (user.employeeId) {
                fetchEmployeeData(user.employeeId);
            } else {
                setLoading(false);
            }
        }
    }, [user]);

    const fetchEmployeeData = async (eid) => {
        try {
            setLoading(true);
            const data = await employeesAPI.getByEmployeeId(eid);
            const mappedData = {
                id: data.id,
                firstName: data.firstName || user?.firstName || '',
                lastName: data.lastName || user?.lastName || '',
                email: data.email || user?.email || '',
                position: data.jobTitle || '',
                department: data.department || user?.department || '',
                phone: data.phone || '',
                joinDate: data.hireDate || '',
                location: data.workLocation || '',
                employeeId: data.employeeId || user?.employeeId || eid,
                manager: data.reportingManagerName || '',
                skills: data.skills ? data.skills.split(',').map(s => s.trim()) : [],
                certifications: data.certifications ? data.certifications.split(',').map(s => s.trim()) : [],
                avatar: null
            };
            setUserData(mappedData);
            setEditForm(mappedData);

            // Proactively update Auth context with latest server data
            if (updateAuthProfile) {
                updateAuthProfile({
                    firstName: mappedData.firstName,
                    lastName: mappedData.lastName,
                    email: mappedData.email,
                    department: mappedData.department
                });
            }

            setError(null);
        } catch (err) {
            console.error('Error fetching employee profile:', err);
            if (err.response?.status === 404) {
                // If it's a 404, we have basic info from user context, which is okay
                console.log('No extended employee record found for ID:', eid);
            } else {
                setError('Unable to reach the server to load full profile details.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = async () => {
        if (isEditing) {
            try {
                // Prepare payload
                const payload = {
                    firstName: editForm.firstName || null,
                    lastName: editForm.lastName || null,
                    email: editForm.email || null,
                    phone: editForm.phone || null,
                    hireDate: editForm.joinDate || null,
                    workLocation: editForm.location || null,
                    jobTitle: editForm.position || null,
                    department: editForm.department || null,
                    reportingManagerName: editForm.manager || null,
                    skills: editForm.skills.join(', '),
                    certifications: editForm.certifications.join(', ')
                };

                // Save changes - use database ID if we have it, otherwise use string employeeId
                if (userData.id) {
                    await employeesAPI.update(userData.id, payload);
                } else if (userData.employeeId) {
                    await employeesAPI.updateByEmployeeId(userData.employeeId, payload);
                } else {
                    throw new Error('No employee identifier found to save changes.');
                }

                setUserData(editForm);

                // Update Auth context if needed
                if (updateAuthProfile) {
                    updateAuthProfile({
                        firstName: editForm.firstName,
                        lastName: editForm.lastName,
                        email: editForm.email
                    });
                }

                setIsEditing(false);
                setError(null);
            } catch (err) {
                console.error('Error saving profile:', err);
                alert('Failed to save profile changes. Please try again.');
            }
        } else {
            setIsEditing(true);
        }
    };

    const handleInputChange = (field, value) => {
        setEditForm({
            ...editForm,
            [field]: value
        });
    };

    const handleAddSkill = () => {
        const newSkill = prompt('Enter a new skill:');
        if (newSkill && newSkill.trim()) {
            setEditForm({
                ...editForm,
                skills: [...editForm.skills, newSkill.trim()]
            });
        }
    };

    const handleRemoveSkill = (skillToRemove) => {
        setEditForm({
            ...editForm,
            skills: editForm.skills.filter(skill => skill !== skillToRemove)
        });
    };

    const handleAddCertification = () => {
        const newCert = prompt('Enter a new certification:');
        if (newCert && newCert.trim()) {
            setEditForm({
                ...editForm,
                certifications: [...editForm.certifications, newCert.trim()]
            });
        }
    };

    const handleRemoveCertification = (certToRemove) => {
        setEditForm({
            ...editForm,
            certifications: editForm.certifications.filter(cert => cert !== certToRemove)
        });
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">My Profile</h1>
                <p className="text-gray-600">View and manage your profile information</p>
                {error && <p className="text-red-500 mt-2">{error}</p>}
            </div>

            <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
                {/* Profile Header */}
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-8 text-white">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div className="flex items-center mb-4 md:mb-0">
                            <div className="h-24 w-24 bg-white/20 rounded-full flex items-center justify-center border-4 border-white/30 relative">
                                {isEditing ? (
                                    <>
                                        {editForm.avatar ? (
                                            <img src={editForm.avatar} alt={editForm.firstName} className="h-20 w-20 rounded-full" />
                                        ) : (
                                            <User className="h-12 w-12 text-white" />
                                        )}
                                        <button className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md hover:shadow-lg transition-shadow">
                                            <Edit className="h-4 w-4 text-gray-600" />
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        {userData.avatar ? (
                                            <img src={userData.avatar} alt={userData.firstName} className="h-20 w-20 rounded-full" />
                                        ) : (
                                            <User className="h-12 w-12 text-white" />
                                        )}
                                    </>
                                )}
                            </div>
                            <div className="ml-6">
                                {isEditing ? (
                                    <>
                                        <input
                                            type="text"
                                            value={editForm.firstName}
                                            onChange={(e) => handleInputChange('firstName', e.target.value)}
                                            className="text-2xl font-bold bg-transparent border-b border-white/50 text-white placeholder-white/70 mb-1"
                                            placeholder="First Name"
                                        />
                                        <input
                                            type="text"
                                            value={editForm.lastName}
                                            onChange={(e) => handleInputChange('lastName', e.target.value)}
                                            className="text-2xl font-bold bg-transparent border-b border-white/50 text-white placeholder-white/70"
                                            placeholder="Last Name"
                                        />
                                        <input
                                            type="text"
                                            value={editForm.position}
                                            onChange={(e) => handleInputChange('position', e.target.value)}
                                            className="text-blue-100 bg-transparent border-b border-white/30 w-full mt-2"
                                            placeholder="Position"
                                        />
                                        <input
                                            type="text"
                                            value={editForm.department}
                                            onChange={(e) => handleInputChange('department', e.target.value)}
                                            className="text-blue-100 bg-transparent border-b border-white/30 w-full mt-1"
                                            placeholder="Department"
                                        />
                                    </>
                                ) : (
                                    <>
                                        <h2 className="text-2xl font-bold">
                                            {userData.firstName} {userData.lastName}
                                        </h2>
                                        <p className="text-blue-100">{user?.role === 'ADMIN' ? 'Admin' : userData.position}</p>
                                        <p className="text-blue-100">{userData.department}</p>
                                    </>
                                )}
                            </div>
                        </div>
                        <button
                            onClick={handleEdit}
                            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${isEditing
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-white text-blue-600 hover:bg-blue-50'}`}
                        >
                            <Edit className="h-4 w-4 mr-2" />
                            {isEditing ? 'Save Changes' : 'Edit Profile'}
                        </button>
                    </div>
                </div>

                {/* Profile Details */}
                <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Personal Information */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                            <div className="space-y-4">
                                <div className="flex items-center">
                                    <Mail className="h-5 w-5 text-gray-400 mr-3" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Email</p>
                                        {isEditing ? (
                                            <input
                                                type="email"
                                                value={editForm.email}
                                                onChange={(e) => handleInputChange('email', e.target.value)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData.email}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <Phone className="h-5 w-5 text-gray-400 mr-3" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Phone</p>
                                        {isEditing ? (
                                            <input
                                                type="tel"
                                                value={editForm.phone}
                                                onChange={(e) => handleInputChange('phone', e.target.value)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData.phone}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Join Date</p>
                                        {isEditing ? (
                                            <input
                                                type="date"
                                                value={editForm.joinDate}
                                                onChange={(e) => handleInputChange('joinDate', e.target.value)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">
                                                {new Date(userData.joinDate).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Location</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editForm.location}
                                                onChange={(e) => handleInputChange('location', e.target.value)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData.location}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Employment Details */}
                        <div>
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Employment Details</h3>
                            <div className="space-y-4">
                                <div className="flex items-center">
                                    <Shield className="h-5 w-5 text-gray-400 mr-3" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Employee ID</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editForm.employeeId}
                                                onChange={(e) => handleInputChange('employeeId', e.target.value)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData.employeeId}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <Briefcase className="h-5 w-5 text-gray-400 mr-3" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Department</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editForm.department}
                                                onChange={(e) => handleInputChange('department', e.target.value)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">{userData.department}</p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex items-center">
                                    <Award className="h-5 w-5 text-gray-400 mr-3" />
                                    <div className="flex-1">
                                        <p className="text-sm text-gray-500">Position</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editForm.position}
                                                onChange={(e) => handleInputChange('position', e.target.value)}
                                                className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                            />
                                        ) : (
                                            <p className="font-medium text-gray-800">
                                                {user?.role === 'ADMIN' ? 'Admin' : userData.position}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1">Reports To</p>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            value={editForm.manager}
                                            onChange={(e) => handleInputChange('manager', e.target.value)}
                                            className="w-full px-2 py-1 border border-gray-300 rounded text-gray-800"
                                        />
                                    ) : (
                                        <p className="font-medium text-gray-800">{userData.manager}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Additional Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Skills */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800">Skills & Expertise</h3>
                        {isEditing && (
                            <button
                                onClick={handleAddSkill}
                                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
                            >
                                + Add Skill
                            </button>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {isEditing ? (
                            editForm.skills.map((skill, index) => (
                                <div key={index} className="flex items-center px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                    {skill}
                                    <button
                                        onClick={() => handleRemoveSkill(skill)}
                                        className="ml-2 text-blue-600 hover:text-blue-800"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))
                        ) : (
                            userData.skills.map((skill, index) => (
                                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                                    {skill}
                                </span>
                            ))
                        )}
                    </div>
                </div>

                {/* Certifications */}
                <div className="bg-white rounded-2xl shadow-sm p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-800">Certifications</h3>
                        {isEditing && (
                            <button
                                onClick={handleAddCertification}
                                className="text-sm text-green-600 hover:text-green-800 flex items-center"
                            >
                                + Add Certification
                            </button>
                        )}
                    </div>
                    <div className="space-y-3">
                        {isEditing ? (
                            editForm.certifications.map((cert, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <Award className="h-4 w-4 text-green-500 mr-2" />
                                        <span className="text-gray-700">{cert}</span>
                                    </div>
                                    <button
                                        onClick={() => handleRemoveCertification(cert)}
                                        className="text-red-500 hover:text-red-700"
                                    >
                                        ×
                                    </button>
                                </div>
                            ))
                        ) : (
                            userData.certifications.map((cert, index) => (
                                <div key={index} className="flex items-center">
                                    <Award className="h-4 w-4 text-green-500 mr-2" />
                                    <span className="text-gray-700">{cert}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {isEditing && (
                <div className="mt-6 flex justify-end space-x-3">
                    <button
                        onClick={() => {
                            setEditForm({ ...userData });
                            setIsEditing(false);
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleEdit}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Save All Changes
                    </button>
                </div>
            )}
        </div>
    );
};

export default UserProfile;