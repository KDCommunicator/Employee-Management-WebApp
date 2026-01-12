import { Navigate, Route, Routes } from 'react-router-dom';
import Analytics from '../components/analytics/Analytics';
const AnalyticsPage = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            <Routes>
                <Route index element={<Analytics />} />
                <Route path="*" element={<Navigate to="" />} />
            </Routes>
        </div>
    );
};

export default AnalyticsPage;