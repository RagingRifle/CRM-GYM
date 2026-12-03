import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useContext, Suspense, lazy } from 'react';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { ToastProvider } from './components/ui/Toast';

// Route-level code splitting: every page below used to be imported eagerly,
// so the very first paint (any role, any route) downloaded the entire app
// — every dashboard, chart library, and QR scanner — in one ~1.5MB bundle.
// Lazy-loading means a route's JS is only fetched when that route is visited.
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Plans = lazy(() => import('./pages/Plans'));
const Members = lazy(() => import('./pages/Members'));
const Payments = lazy(() => import('./pages/Payments'));
const Sales = lazy(() => import('./pages/Sales'));
const Attendance = lazy(() => import('./pages/Attendance'));
const Expenses = lazy(() => import('./pages/Expenses'));
const Dues = lazy(() => import('./pages/Dues'));
const MemberDashboard = lazy(() => import('./pages/MemberDashboard'));
const Reports = lazy(() => import('./pages/Reports'));
const FreezeManagement = lazy(() => import('./pages/FreezeManagement'));
const Classes = lazy(() => import('./pages/Classes'));
const MemberClasses = lazy(() => import('./pages/MemberClasses'));
const MemberSupport = lazy(() => import('./pages/MemberSupport'));
const Leads = lazy(() => import('./pages/Leads'));
const Analytics = lazy(() => import('./pages/Analytics'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));
const Branches = lazy(() => import('./pages/Branches'));
const Staff = lazy(() => import('./pages/Staff'));
const SuperAdminDashboard = lazy(() => import('./pages/superadmin/SuperAdminDashboard'));
const AdminManagement = lazy(() => import('./pages/superadmin/AdminManagement'));
const BodyAssessments = lazy(() => import('./pages/BodyAssessments'));
const TrainerAttendancePage = lazy(() => import('./pages/TrainerAttendancePage'));
const PayrollPage = lazy(() => import('./pages/PayrollPage'));
const WorkoutPlans = lazy(() => import('./pages/WorkoutPlans'));
const DietPlans = lazy(() => import('./pages/DietPlans'));
const Settings = lazy(() => import('./pages/Settings'));
const GymProfileDiscovery = lazy(() => import('./pages/GymProfileDiscovery'));
const DiscoveryApprovalQueue = lazy(() => import('./pages/superadmin/DiscoveryApprovalQueue'));
const StaffLogin = lazy(() => import('./pages/StaffLogin'));
const Products = lazy(() => import('./pages/Products'));
const Shopping = lazy(() => import('./pages/Shopping'));
const Reminders = lazy(() => import('./pages/Reminders'));

const PageLoader = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
    <div className="spinner"></div>
  </div>
);

function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <PageLoader />;

  return (
    <ToastProvider>
      <Router>
        <Suspense fallback={<PageLoader />}>
        <Routes>
        <Route path="/" element={<Navigate to={import.meta.env.VITE_TENANT_MODE === 'true' ? '/control-room' : '/member-login'} replace />} />
        <Route path="/login" element={<Navigate to="/member-login" replace />} />
        <Route path="/member-login" element={<Login key="gymcrm_member" portal="h4_member" />} />
        <Route path="/h4/login" element={<Navigate to="/member-login" replace />} />
        <Route path="/staff-login" element={<StaffLogin />} />
        <Route path="/control-room" element={import.meta.env.VITE_TENANT_MODE === 'true'
          ? <Login key="branch-admin" portal="h4_admin" />
          : <Login key="control-room" restrictedAdmin />} />
        <Route path="/control-panel" element={<Navigate to="/control-room" replace />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/" replace />} />

        <Route path="/superadmin/dashboard" element={
          <ProtectedRoute roles={['superadmin']}>
            <Layout>
              <SuperAdminDashboard />
            </Layout>
          </ProtectedRoute>
        } />





        <Route path="/products" element={<ProtectedRoute roles={['admin', 'h4_admin', 'superadmin']}><Layout><Products /></Layout></ProtectedRoute>} />

        <Route path="/automations" element={<Navigate to="/reminders" replace />} />
        <Route path="/reminders" element={<ProtectedRoute roles={['admin', 'receptionist', 'h4_admin', 'h4_branch_admin', 'superadmin']}><Layout><Reminders /></Layout></ProtectedRoute>} />



        <Route path="/superadmin/admins" element={
          <ProtectedRoute roles={['superadmin']}>
            <Layout>
              <AdminManagement />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/h4/admins" element={<Navigate to="/dashboard" replace />} />








        <Route path="/dashboard" element={
          <ProtectedRoute roles={['admin', 'h4_admin', 'superadmin']}>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        } />



        <Route path="/plans" element={
          <ProtectedRoute roles={['admin', 'h4_admin', 'superadmin']}>
            <Layout>
              <Plans />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/members" element={
          <ProtectedRoute roles={['admin', 'receptionist', 'superadmin', 'h4_admin']}>
            <Layout>
              <Members />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/payments" element={
          <ProtectedRoute roles={['admin', 'receptionist', 'h4_admin']}>
            <Layout>
              <Payments />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/attendance" element={
          <ProtectedRoute roles={['admin', 'trainer', 'h4_admin']}>
            <Layout>
              <Attendance />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/expenses" element={
          <ProtectedRoute roles={['admin', 'h4_admin']}>
            <Layout>
              <Expenses />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/dues" element={
          <ProtectedRoute roles={['admin', 'receptionist', 'h4_admin']}>
            <Layout>
              <Dues />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/member-dashboard" element={
          <ProtectedRoute roles={['member']}>
            <Layout>
              <MemberDashboard />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/shopping" element={<ProtectedRoute roles={['member']}><Layout><Shopping /></Layout></ProtectedRoute>} />

        <Route path="/reports" element={
          <ProtectedRoute roles={['admin', 'h4_admin']}>
            <Layout>
              <Reports />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/freeze" element={
          <ProtectedRoute roles={['admin', 'receptionist', 'h4_admin']}>
            <Layout>
              <FreezeManagement />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/classes" element={
          <ProtectedRoute roles={['admin', 'trainer', 'h4_admin']}>
            <Layout>
              <Classes />
            </Layout>
          </ProtectedRoute>
        } />



        <Route path="/member-classes" element={
          <ProtectedRoute roles={['member']}>
            <Layout>
              <MemberClasses />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/member-support" element={
          <ProtectedRoute roles={['member']}>
            <Layout>
              <MemberSupport />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/leads" element={
          <ProtectedRoute roles={['admin', 'receptionist', 'h4_admin']}>
            <Layout>
              <Leads />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/analytics" element={
          <ProtectedRoute roles={['admin', 'h4_admin']}>
            <Layout>
              <Analytics />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/sales" element={
          <ProtectedRoute roles={['admin', 'receptionist', 'h4_admin', 'superadmin']}>
            <Layout><Sales /></Layout>
          </ProtectedRoute>
        } />






        <Route path="/audit" element={
          <ProtectedRoute roles={['superadmin', 'h4_admin']}>
            <Layout>
              <AuditLogs />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/branches" element={
          <ProtectedRoute roles={['admin', 'h4_admin']}>
            <Layout>
              <Branches />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/staff" element={
          <ProtectedRoute roles={['admin', 'h4_admin']}>
            <Layout>
              <Staff />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/body-assessments" element={
          <ProtectedRoute roles={['admin', 'trainer', 'member', 'h4_admin']}>
            <Layout>
              <BodyAssessments />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/trainer-attendance" element={
          <ProtectedRoute roles={['admin', 'trainer', 'h4_admin']}>
            <Layout>
              <TrainerAttendancePage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/payroll" element={
          <ProtectedRoute roles={['admin', 'trainer', 'h4_admin']}>
            <Layout>
              <PayrollPage />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/workout-plans" element={
          <ProtectedRoute roles={['admin', 'trainer', 'member', 'h4_admin']}>
            <Layout>
              <WorkoutPlans />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/diet-plans" element={
          <ProtectedRoute roles={['admin', 'trainer', 'member', 'h4_admin']}>
            <Layout>
              <DietPlans />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/gym-social-profile" element={
          <ProtectedRoute roles={['admin', 'h4_admin']}>
            <Layout>
              <GymProfileDiscovery />
            </Layout>
          </ProtectedRoute>
        } />



        <Route path="/superadmin/discovery-approvals" element={
          <ProtectedRoute roles={['superadmin', 'h4_admin']}>
            <Layout>
              <DiscoveryApprovalQueue />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="/settings" element={
          <ProtectedRoute roles={['admin', 'h4_admin', 'superadmin']}>
            <Layout>
              <Settings />
            </Layout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      </Suspense>
    </Router>
  </ToastProvider>
  );
}

export default App;
