// src/App.jsx - Main App Component with Routing
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toast } from './components/Toast';
import { ProtectedRoute, RoleProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { TechnicianDashboard } from './pages/TechnicianDashboard';
import { TicketsPage } from './pages/TicketsPage';
import { CustomersPage } from './pages/CustomersPage';
import { DevicesPage } from './pages/DevicesPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { TechniciansPage } from './pages/TechniciansPage';
import { ProductsPage } from './pages/ProductsPage';

export default function App() {
  return (
    <Router>
      <Toast />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/tech/dashboard"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['technician']}>
                <TechnicianDashboard />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <TicketsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customers"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['admin']}>
                <CustomersPage />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/devices"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['admin']}>
                <DevicesPage />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/technicians"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['admin']}>
                <TechniciansPage />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['admin']}>
                <ProductsPage />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />

        <Route
          path="/invoices"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={['admin']}>
                <InvoicesPage />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        />

        {/* Error Pages */}
        <Route
          path="/unauthorized"
          element={
            <div className="min-h-screen bg-gradient-to-br from-red-600 to-red-900 flex items-center justify-center">
              <div className="text-center text-white">
                <h1 className="text-6xl font-bold mb-4">403</h1>
                <p className="text-xl mb-6">Access Denied</p>
                <p className="text-gray-200 mb-8">You don't have permission to access this page.</p>
                <a href="/login" className="btn-primary">Return to Login</a>
              </div>
            </div>
          }
        />

        {/* Catch All */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}
