import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'

// Context Providers
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'

// Components
import PrivateRoute from './components/auth/PrivateRoute'
import ProtectedRoute from './components/auth/ProtectedRoute'
import ErrorBoundary from './components/common/ErrorBoundary'
import Layout from './components/common/Layout'
import ScrollToTop from './components/common/ScrollToTop'

// Pages
import PositionDetail from './components/employees/PositionDetail'
import PositionOpenings from './components/employees/PositionOpenings'
import PerformanceDetail from './components/performance/PerformanceDetail'
import PerformanceForm from './components/performance/PerformanceForm'
import Analytics from './pages/Analytics'
import Attendance from './pages/Attendance'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import Login from './pages/Login'
import Notifications from './pages/Notifications'
import Payroll from './pages/Payroll'
import Performance from './pages/Performance'
import Settings from './pages/Settings'
import Surveys from './pages/Surveys'
import Tasks from './pages/Tasks'
import TimeTracking from './pages/TimeTracking'
import Training from './pages/Training'
import UserProfile from './pages/UserProfile'

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <ErrorBoundary>
            <ScrollToTop />
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Protected Routes with Layout */}
              <Route element={
                <PrivateRoute>
                  <Layout />
                </PrivateRoute>
              }>

                {/* Dashboard (Accessible to all) */}
                <Route path="/dashboard" element={<Dashboard />} />

                {/* Admin Only Routes */}
                <Route path="/employees/*" element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <Employees />
                  </ProtectedRoute>
                } />
                <Route path="/payroll/*" element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <Payroll />
                  </ProtectedRoute>
                } />
                <Route path="/analytics/*" element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <Analytics />
                  </ProtectedRoute>
                } />

                {/* Shared/Employee Routes */}
                <Route path="/tasks/*" element={<Tasks />} />
                <Route path="/attendance/*" element={<Attendance />} />
                <Route path="/training/*" element={<Training />} />
                <Route path="/performance/*" element={<Performance />} />
                <Route path="/performance/new" element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <PerformanceForm />
                  </ProtectedRoute>
                } />
                <Route path="/performance/:id" element={<PerformanceDetail />} />
                <Route path="/performance/:id/edit" element={
                  <ProtectedRoute requiredRole="ADMIN">
                    <PerformanceForm />
                  </ProtectedRoute>
                } />
                <Route path="/settings/*" element={<Settings />} />
                <Route path="/profile" element={<UserProfile />} />
                <Route path="/notifications" element={<Notifications />} />
                <Route path="/surveys/*" element={<Surveys />} />
                <Route path="/careers" element={<PositionOpenings />} />
                <Route path="/careers/:id" element={<PositionDetail />} />
                <Route path="/time-tracking" element={<TimeTracking />} />

                {/* Legacy Route Aliases for old notifications */}
                <Route path="/trainings/*" element={<Navigate to="/training" replace />} />
                <Route path="/projects/*" element={<Navigate to="/tasks/projects" replace />} />
              </Route>

              {/* Catch all - redirect to dashboard (not root) */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </ErrorBoundary>
        </ThemeProvider>
      </AuthProvider>
    </Router >
  )
}

export default App