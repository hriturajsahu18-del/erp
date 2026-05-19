// src/layouts/AuthLayout.jsx - Authentication Layout
import React from 'react';

export const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">ITSM ERP System</h1>
          <p className="text-center text-gray-500 mb-6">IT Service Management Platform</p>
          {children}
        </div>
      </div>
    </div>
  );
};
