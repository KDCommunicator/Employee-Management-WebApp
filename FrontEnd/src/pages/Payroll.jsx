import { Navigate, Route, Routes } from 'react-router-dom';
import PayrollForm from '../components/payroll/PayrollForm';
import PayrollGenerator from '../components/payroll/PayrollGenerator';
import PayrollList from '../components/payroll/PayrollList';
import PayslipViewer from '../components/payroll/PayslipViewer';
import SalaryStructure from '../components/payroll/SalaryStructure';
import SalaryStructureForm from '../components/payroll/SalaryStructureForm';

const PayrollPage = () => {
    return (
        <Routes>
            <Route index element={<PayrollList />} />
            <Route path="new" element={<PayrollForm />} />
            <Route path="generate" element={<PayrollGenerator />} />
            <Route path="salary-structure" element={<SalaryStructure />} />
            <Route path="salary-structure/new" element={<SalaryStructureForm />} />
            <Route path="salary-structure/edit/:id" element={<SalaryStructureForm />} />
            <Route path=":id" element={<PayslipViewer />} />
            <Route path="*" element={<Navigate to="" />} />
        </Routes>
    );
};

export default PayrollPage;