import { ErrorBoundary } from '@orca/ui';
import { Routes, Route } from 'react-router-dom';
import Loader from './components/Loader';
import PageShell from './components/PageShell';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import BranchesPage from './pages/BranchesPage';
import ShiftsPage from './pages/ShiftsPage';
import PartnersPage from './pages/PartnersPage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  const isLoading = false;

  if (isLoading) {
    return <Loader />;
  }

  return (
    <ErrorBoundary>
      <PageShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/branches" element={<BranchesPage />} />
          <Route path="/shifts" element={<ShiftsPage />} />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageShell>
    </ErrorBoundary>
  );
}
