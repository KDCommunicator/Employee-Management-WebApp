import PropTypes from 'prop-types';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import LoadingSpinner from '../common/LoadingSpinner';

const PrivateRoute = ({ children, roles = [] }) => {
    const { user, loading, isAuthenticated } = useAuth();
    const location = useLocation();

    // Show loading spinner while checking authentication
    if (loading) {
        return (
            <div className="private-route-loading">
                <LoadingSpinner size="lg" />
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!isAuthenticated) {
        // Check if we're already on login page to prevent infinite redirect
        if (location.pathname !== '/login') {
            return <Navigate to="/login" state={{ from: location }} replace />;
        }
        return null; // Already on login page
    }

    // Check role-based access if roles are specified
    if (roles.length > 0 && user && user.role) {
        const userRole = user.role;
        const hasRequiredRole = roles.includes(userRole);

        if (!hasRequiredRole && location.pathname !== '/unauthorized') {
            return (
                <Navigate
                    to="/unauthorized"
                    state={{
                        from: location,
                        requiredRoles: roles,
                        userRole: userRole
                    }}
                    replace
                />
            );
        }
    }

    // Return children if all checks pass
    return children;
};

PrivateRoute.propTypes = {
    children: PropTypes.node.isRequired,
    roles: PropTypes.arrayOf(PropTypes.string)
};

export default PrivateRoute;