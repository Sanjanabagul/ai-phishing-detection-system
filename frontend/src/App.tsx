import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import DashboardLayout from './components/layout/DashboardLayout';
import DashboardHome from './pages/DashboardHome';
import UrlScanner from './pages/UrlScanner';
import EmailScanner from './pages/EmailScanner';
import SmsScanner from './pages/SmsScanner';
import ScanHistory from './pages/ScanHistory';
import ThreatIntel from './pages/ThreatIntel';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

import { ThemeProvider } from './components/ThemeProvider';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const isAuth = localStorage.getItem("phishguard-auth") === "true";
  const location = useLocation();

  if (!isAuth) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="phishguard-theme">
      <Router>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          
          <Route path="/dashboard" element={
            <AuthGuard>
              <DashboardLayout />
            </AuthGuard>
          }>
          <Route index element={<DashboardHome />} />
          <Route path="url-scanner" element={<UrlScanner />} />
          <Route path="email-scanner" element={<EmailScanner />} />
          <Route path="sms-scanner" element={<SmsScanner />} />
          <Route path="threat-intel" element={<ThreatIntel />} />
          <Route path="history" element={<ScanHistory />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </ThemeProvider>
  );
}

export default App;
