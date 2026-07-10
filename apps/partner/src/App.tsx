import { ErrorBoundary } from '@orca/ui';
import { Navigate, Route, Routes } from 'react-router-dom';
import RequirePartnerAuth from './auth/RequirePartnerAuth';
import { PartnerSessionProvider, usePartnerSession } from './auth/session';
import Loader from './components/Loader';
import PageShell from './components/PageShell';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import ShiftsPage from './pages/ShiftsPage';
import EarningsPage from './pages/EarningsPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

function RootRedirect() {
  const session = usePartnerSession();

  if (session.loading) {
    return <Loader />;
  }

  if (session.authenticated) {
    return <Navigate to="/home" replace />;
  }

  return <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <PartnerSessionProvider>
      <ErrorBoundary>
        <PageShell>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route
              path="/home"
              element={
                <RequirePartnerAuth>
                  <HomePage />
                </RequirePartnerAuth>
              }
            />
            <Route
              path="/shifts"
              element={
                <RequirePartnerAuth>
                  <ShiftsPage />
                </RequirePartnerAuth>
              }
            />
            <Route
              path="/earnings"
              element={
                <RequirePartnerAuth>
                  <EarningsPage />
                </RequirePartnerAuth>
              }
            />
            <Route
              path="/profile"
              element={
                <RequirePartnerAuth>
                  <ProfilePage />
                </RequirePartnerAuth>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageShell>
      </ErrorBoundary>
    </PartnerSessionProvider>
  );
}
