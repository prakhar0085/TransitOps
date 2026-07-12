import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';
import Trips from './pages/Trips';
import Maintenance from './pages/Maintenance';
import FuelExpenses from './pages/FuelExpenses';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Protected Dashboard Layout */}
          <Route
            path="/"
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            <Route
              path="dashboard"
              element={
                <PrivateRoute allowedRoles={['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst']}>
                  <Dashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="vehicles"
              element={
                <PrivateRoute allowedRoles={['Fleet Manager', 'Dispatcher']}>
                  <Vehicles />
                </PrivateRoute>
              }
            />
            <Route
              path="drivers"
              element={
                <PrivateRoute allowedRoles={['Safety Officer', 'Dispatcher']}>
                  <Drivers />
                </PrivateRoute>
              }
            />
            <Route
              path="trips"
              element={
                <PrivateRoute allowedRoles={['Dispatcher']}>
                  <Trips />
                </PrivateRoute>
              }
            />
            <Route
              path="maintenance"
              element={
                <PrivateRoute allowedRoles={['Fleet Manager']}>
                  <Maintenance />
                </PrivateRoute>
              }
            />
            <Route
              path="fuel-expenses"
              element={
                <PrivateRoute allowedRoles={['Financial Analyst']}>
                  <FuelExpenses />
                </PrivateRoute>
              }
            />
            <Route
              path="reports"
              element={
                <PrivateRoute allowedRoles={['Fleet Manager', 'Financial Analyst']}>
                  <Reports />
                </PrivateRoute>
              }
            />
            <Route
              path="settings"
              element={
                <PrivateRoute allowedRoles={['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst']}>
                  <Settings />
                </PrivateRoute>
              }
            />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--toast-bg, #fff)',
              color: 'var(--toast-color, #1e293b)',
              border: '1px solid var(--toast-border, #e2e8f0)',
              borderRadius: '12px',
              fontSize: '13px',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)',
            },
            success: {
              iconTheme: { primary: '#10b981', secondary: '#fff' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#fff' },
            },
          }}
        />
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
