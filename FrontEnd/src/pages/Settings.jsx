import { Navigate, Route, Routes } from 'react-router-dom';
import GeneralSettings from '../components/settings/GeneralSetting';
import UserManagement from '../components/settings/UserManagement';
import UserManagementForm from '../components/settings/UserManagementForm';
import { useAuth } from '../contexts/AuthContext';

const SettingsPage = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN';

    return (
        <Routes>
            <Route index element={<GeneralSettings />} />
            <Route
                path="users"
                element={isAdmin ? <UserManagement /> : <Navigate to="/settings" replace />}
            />
            <Route
                path="users/add"
                element={isAdmin ? <UserManagementForm /> : <Navigate to="/settings" replace />}
            />
            <Route
                path="users/edit/:id"
                element={isAdmin ? <UserManagementForm /> : <Navigate to="/settings" replace />}
            />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default SettingsPage;