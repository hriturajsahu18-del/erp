// src/components/DashboardCard.jsx - Dashboard Card Component
import React from 'react';

export const DashboardCard = ({ title, value, icon: Icon, color = 'blue' }) => {
  const bgColors = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
        </div>
        <div className={`${bgColors[color]} p-4 rounded-lg text-white`}>
          {Icon && <Icon size={28} />}
        </div>
      </div>
    </div>
  );
};
