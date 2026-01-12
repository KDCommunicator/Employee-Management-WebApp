import { Navigate, Route, Routes } from 'react-router-dom';
import AttendanceDashboard from '../components/attendance/AttendanceDashboard';
import CheckInOut from '../components/attendance/CheckInOut';
import LeaveManagement from '../components/attendance/LeaveManagement';
import LeaveManagementDetail from '../components/attendance/LeaveManagementDetail';
import LeaveRequestForm from '../components/attendance/LeaveRequestForm';

const AttendancePage = () => {
    return (
        <Routes>
            <Route index element={<AttendanceDashboard />} />
            <Route path="check-in-out" element={<CheckInOut />} />
            <Route path="leave" element={<LeaveManagement />} />
            <Route path="leave/new" element={<LeaveRequestForm />} />
            <Route path="leave/detail/:id" element={<LeaveManagementDetail />} />
            <Route path="leave/edit/:id" element={<LeaveRequestForm />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default AttendancePage;