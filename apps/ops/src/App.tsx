import { ErrorBoundary } from '@orca/ui';
import { Navigate, Route, Routes } from 'react-router-dom';
import RequireOpsAuth from './auth/RequireOpsAuth';
import { OpsSessionProvider, useOpsSession } from './auth/session';
import Loader from './components/Loader';
import PageShell from './components/PageShell';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import PartnersPage from './pages/PartnersPage';
import BusinessesPage from './pages/BusinessesPage';
import ShiftsPage from './pages/ShiftsPage';
import VerificationsPage from './pages/VerificationsPage';
import PaymentsPage from './pages/PaymentsPage';
import DisputesPage from './pages/DisputesPage';
import SupportPage from './pages/SupportPage';
import AuditLogsPage from './pages/AuditLogsPage';
import NotFoundPage from './pages/NotFoundPage';

function RootRedirect() {
  const session = useOpsSession();

  if (session.loading) {
    return <Loader />;
  }

  if (session.authenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <OpsSessionProvider>
      <ErrorBoundary>
        <PageShell>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/dashboard"
              element={
                <RequireOpsAuth>
                  <DashboardPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/partners"
              element={
                <RequireOpsAuth>
                  <PartnersPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/businesses"
              element={
                <RequireOpsAuth>
                  <BusinessesPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/shifts"
              element={
                <RequireOpsAuth>
                  <ShiftsPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/verifications"
              element={
                <RequireOpsAuth>
                  <VerificationsPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/payments"
              element={
                <RequireOpsAuth>
                  <PaymentsPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/disputes"
              element={
                <RequireOpsAuth>
                  <DisputesPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/support"
              element={
                <RequireOpsAuth>
                  <SupportPage />
                </RequireOpsAuth>
              }
            />
            <Route
              path="/audit-logs"
              element={
                <RequireOpsAuth>
                  <AuditLogsPage />
                </RequireOpsAuth>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageShell>
      </ErrorBoundary>
    </OpsSessionProvider>
  );
}
