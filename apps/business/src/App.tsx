import { ErrorBoundary } from '@orca/ui';
import { Navigate, Route, Routes } from 'react-router-dom';
import RequireBusinessAuth from './auth/RequireBusinessAuth';
import { BusinessSessionProvider, useBusinessSession } from './auth/session';
import Loader from './components/Loader';
import PageShell from './components/PageShell';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import BranchesPage from './pages/BranchesPage';
import ShiftsPage from './pages/ShiftsPage';
import PartnersPage from './pages/PartnersPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

function RootRedirect() {
  const session = useBusinessSession();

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
    <BusinessSessionProvider>
      <ErrorBoundary>
        <PageShell>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route
              path="/dashboard"
              element={
                <RequireBusinessAuth>
                  <DashboardPage />
                </RequireBusinessAuth>
              }
            />
            <Route
              path="/branches"
              element={
                <RequireBusinessAuth>
                  <BranchesPage />
                </RequireBusinessAuth>
              }
            />
            <Route
              path="/shifts"
              element={
                <RequireBusinessAuth>
                  <ShiftsPage />
                </RequireBusinessAuth>
              }
            />
            <Route
              path="/partners"
              element={
                <RequireBusinessAuth>
                  <PartnersPage />
                </RequireBusinessAuth>
              }
            />
            <Route
              path="/reports"
              element={
                <RequireBusinessAuth>
                  <ReportsPage />
                </RequireBusinessAuth>
              }
            />
            <Route
              path="/settings"
              element={
                <RequireBusinessAuth>
                  <SettingsPage />
                </RequireBusinessAuth>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageShell>
      </ErrorBoundary>
    </BusinessSessionProvider>
  );
}
