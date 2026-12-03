import { useContext } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { requiredPlan, useWorkspacePlan } from '../context/WorkspacePlanContext';

const BRANCH_ADMIN_PATHS = ['/dashboard', '/members', '/leads', '/reminders', '/plans', '/classes', '/body-assessments', '/payments', '/sales', '/expenses', '/dues', '/attendance', '/trainer-attendance', '/payroll', '/reports', '/freeze', '/analytics', '/workout-plans', '/diet-plans'];

const ProtectedRoute = ({ children, roles }) => {
    const { user, loading } = useContext(AuthContext);
    const { pathname } = useLocation();
    const { plan, failed, featureEnabled } = useWorkspacePlan();

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <div className="spinner"></div>
        </div>
    );

    if (!user) return <Navigate to={import.meta.env.VITE_TENANT_MODE === 'true' ? '/control-room' : '/login'} replace />;

    if (import.meta.env.VITE_TENANT_MODE !== 'true' && user.role === 'h4_admin' && user.branchId && !BRANCH_ADMIN_PATHS.includes(window.location.pathname)) {
        return <Navigate to="/dashboard" replace />;
    }

    if (roles && user.role !== 'superadmin' && !roles.includes(user.role)) {
        const defaultPath = user.role === 'h4_admin' || user.role === 'admin' ? '/dashboard'
            : user.role === 'trainer' ? '/attendance'
                : user.role === 'member' ? '/member-dashboard' : '/members';
        return <Navigate to={defaultPath} replace />;
    }

    const access = requiredPlan(pathname);
    if (access && !featureEnabled(access.feature)) {
        return <main className="admin-theme" style={{ maxWidth: 640, margin: '3rem auto', padding: '0 1rem' }}>
            <section className="admin-page-heading">
                <div>
                    <h1>{failed ? 'Unable to check your plan' : plan ? `Available on ${access.plan}` : 'Checking your plan'}</h1>
                    {plan && <p>Your workspace uses {plan.name}. Contact your workspace provider to change plans.</p>}
                </div>
                <Link className="btn btn-secondary" to={user.role === 'member' ? '/member-dashboard' : '/dashboard'}>Back to dashboard</Link>
            </section>
        </main>;
    }
    return children;
};

export default ProtectedRoute;
