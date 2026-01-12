import { Outlet } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import Footer from './Footer';
import Header from './Header';
import './Layout.css';
import Sidebar from './Sidebar';

const Layout = () => {
    const { sidebarCollapsed, toggleSidebar } = useTheme();

    return (
        <div className="layout-container">
            <Header
                onToggleSidebar={toggleSidebar}
                sidebarCollapsed={sidebarCollapsed} // PASS THIS
            />

            <div className="layout-content">
                <Sidebar
                    collapsed={sidebarCollapsed}
                    onToggle={toggleSidebar}
                />

                <main className={`main-content ${sidebarCollapsed ? 'collapsed' : 'expanded'}`}>
                    <div className="content-wrapper">
                        <Outlet />
                    </div>
                    <Footer />
                </main>
            </div>
        </div>
    );
};

// Alternative layout without footer in main content
export const SimpleLayout = ({ children }) => {
    const { sidebarCollapsed, toggleSidebar } = useTheme();

    return (
        <div className="layout-container">
            <Header
                onToggleSidebar={toggleSidebar}
                sidebarCollapsed={sidebarCollapsed} // PASS THIS
            />

            <div className="layout-content">
                <Sidebar
                    collapsed={sidebarCollapsed}
                    onToggle={toggleSidebar}
                />

                <main className={`main-content ${sidebarCollapsed ? 'collapsed' : 'expanded'}`}>
                    <div className="p-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

// Layout for auth pages (login, register)
export const AuthLayout = ({ children }) => (
    <div className="auth-layout">
        {children}
    </div>
);

// Layout for error pages
export const ErrorLayout = ({ children }) => (
    <div className="error-layout">
        {children}
    </div>
);

export default Layout;