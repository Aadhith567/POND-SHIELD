import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DemoModeProvider } from './context/DemoModeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import AppLayout from './layouts/AppLayout';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Ponds from './pages/Ponds';
import PondDetails from './pages/PondDetails';
import LiveMonitoring from './pages/LiveMonitoring';
import AICamera from './pages/AICamera';
import Alerts from './pages/Alerts';
import Incidents from './pages/Incidents';
import Actions from './pages/Actions';
import Analytics from './pages/Analytics';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

export default function App() {
  return (
    <AuthProvider>
      <DemoModeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/ponds" element={<Ponds />} />
              <Route path="/ponds/:id" element={<PondDetails />} />
              <Route path="/live-monitoring" element={<LiveMonitoring />} />
              <Route path="/ai-camera" element={<AICamera />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/incidents" element={<Incidents />} />
              <Route path="/actions" element={<Actions />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </DemoModeProvider>
    </AuthProvider>
  );
}
