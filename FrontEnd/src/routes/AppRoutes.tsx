import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';

// Import Pages
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { ForgotPassword } from '../pages/ForgotPassword';
import { Dashboard } from '../pages/Dashboard';
import { ScanUrl } from '../pages/ScanUrl';
import { ScanMessage } from '../pages/ScanMessage';
import { FakeJob } from '../pages/FakeJob';
import { Reports } from '../pages/Reports';
import { History } from '../pages/History';
import { WhatsAppMonitoring } from '../pages/WhatsAppMonitoring';
import { Admin } from '../pages/Admin';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>

      {/* Protected Dashboard Routes */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/scan-url" element={<ScanUrl />} />
        <Route path="/scan-message" element={<ScanMessage />} />
        <Route path="/fake-job" element={<FakeJob />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/history" element={<History />} />
        <Route path="/whatsapp-monitoring" element={<WhatsAppMonitoring />} />
        
        {/* Admin Restricted Route */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Default Catch-All */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
