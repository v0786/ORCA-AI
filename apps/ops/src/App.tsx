import { ErrorBoundary } from '@orca/ui';
import { Routes, Route } from 'react-router-dom';
import Loader from './components/Loader';
import PageShell from './components/PageShell';
import HomePage from './pages/HomePage';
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
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/businesses" element={<BusinessesPage />} />
          <Route path="/shifts" element={<ShiftsPage />} />
          <Route path="/verifications" element={<VerificationsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/disputes" element={<DisputesPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="/audit-logs" element={<AuditLogsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </PageShell>
    </ErrorBoundary>
  );
}
