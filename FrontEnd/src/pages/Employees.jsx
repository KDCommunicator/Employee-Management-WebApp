import { Navigate, Route, Routes } from 'react-router-dom';
import Department from '../components/employees/Department';
import DepartmentDetail from '../components/employees/DepartmentDetail';
import DepartmentForm from '../components/employees/DepartmentForm';
import EmployeeDetail from '../components/employees/EmployeeDetail';
import EmployeeForm from '../components/employees/EmployeeForm';
import EmployeeList from '../components/employees/EmployeeList';
import Position from '../components/employees/Position';
import PositionDetail from '../components/employees/PositionDetail';
import PositionForm from '../components/employees/PositionForm';

const EmployeesPage = () => {
    return (
        <Routes>
            <Route index element={<EmployeeList />} />
            <Route path="new" element={<EmployeeForm />} />
            <Route path="departments" element={<Department />} />
            <Route path="departments/new" element={<DepartmentForm />} />
            <Route path="departments/:id" element={<DepartmentDetail />} />
            <Route path="departments/:id/edit" element={<DepartmentForm />} />
            <Route path="positions" element={<Position />} />
            <Route path="positions/new" element={<PositionForm />} />
            <Route path="positions/:id" element={<PositionDetail />} />
            <Route path="positions/:id/edit" element={<PositionForm />} />
            <Route path=":id" element={<EmployeeDetail />} />
            <Route path=":id/edit" element={<EmployeeForm />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default EmployeesPage;