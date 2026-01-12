import { Building, Edit2, Mail, Phone, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersAPI } from '../../api/users';
import DataTable from '../../components/shared/DataTable';

const UserManagement = () => {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const data = await usersAPI.getAll();
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Failed to fetch users:', error);
            setError(error.response?.data?.message || error.message || 'Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (user) => {
        // Using confirm because custom modal logic isn't set up yet
        if (!window.confirm(`Are you sure you want to delete ${user.firstName} ${user.lastName}? This will also delete the associated employee record.`)) {
            return;
        }

        try {
            await usersAPI.delete(user.id);
            setUsers(users.filter(u => u.id !== user.id));
            alert('User deleted successfully');
        } catch (error) {
            console.error('Failed to delete user:', error);
            alert('Failed to delete user. Please try again.');
        }
    };

    const filteredUsers = users.filter(user =>
        user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const columns = [
        {
            field: 'name',
            header: 'User',
            sortable: true,
            render: (_, user) => (
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                        {user.firstName?.[0]}{user.lastName?.[0]}
                    </div>
                    <div>
                        <div className="font-medium text-gray-900">{user.firstName} {user.lastName}</div>
                        <div className="text-sm text-gray-500">{user.jobTitle || user.designation || 'Employee'}</div>
                    </div>
                </div>
            )
        },
        {
            field: 'contact',
            header: 'Contact',
            sortable: false,
            render: (_, user) => (
                <div className="space-y-1">
                    <div className="flex items-center text-sm text-gray-600">
                        <Mail className="h-3 w-3 mr-2 text-gray-400" />
                        {user.email}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                        <Phone className="h-3 w-3 mr-2 text-gray-400" />
                        {user.phone || user.phoneNumber || 'N/A'}
                    </div>
                </div>
            )
        },
        {
            field: 'department',
            header: 'Department',
            sortable: true,
            render: (value) => (
                <div className="flex items-center text-sm text-gray-600">
                    <Building className="h-3 w-3 mr-2 text-gray-400" />
                    {value || 'Unassigned'}
                </div>
            )
        }
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
                <p className="text-gray-600 mt-1">View and manage system users</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-lg flex justify-between items-center">
                    <span>Error: {error}</span>
                    <button onClick={fetchUsers} className="text-sm underline hover:no-underline">Retry</button>
                </div>
            )}

            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 hover:border-blue-400 transition-colors"
                        />
                    </div>
                    <button
                        onClick={() => navigate('add')}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm active:scale-95"
                    >
                        <Plus className="h-4 w-4" />
                        Add User
                    </button>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <DataTable
                        columns={columns}
                        data={filteredUsers}
                        loading={loading}
                        itemsPerPage={10}
                        totalPages={Math.ceil(filteredUsers.length / 10)}
                        rowActions={(user) => (
                            <div className="flex justify-end gap-2">
                                <button
                                    onClick={() => navigate(`edit/${user.id}`)}
                                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Edit User"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(user)}
                                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Delete User"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        )}
                        emptyMessage="No users found matching your search."
                    />
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
