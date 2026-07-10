import { ErrorBoundary } from '@orca/ui';
import { Routes, Route } from 'react-router-dom';
import Loader from './components/Loader';
import PageShell from './components/PageShell';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import ShiftsPage from './pages/ShiftsPage';
import EarningsPage from './pages/EarningsPage';
import ProfilePage from './pages/ProfilePage';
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
          <Route path="/home" element={<HomePage />} />
          <Route path="/shifts" element={<ShiftsPage />} />
          <Route path="/earnings" element={<EarningsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageShell>
    </ErrorBoundary>
  );
}
