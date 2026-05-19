// src/pages/AdminDashboard.jsx - Admin Dashboard Page
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { DashboardCard } from '../components/DashboardCard';
import { ticketAPI, invoiceAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { BarChart3, CheckCircle, Clock, DollarSign, AlertCircle } from 'lucide-react';

export const AdminDashboard = () => {
  const [metrics, setMetrics] = useState({
    totalTickets: 0,
    pendingTickets: 0,
    completedTickets: 0,
    revenue: 0,
  });
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch all tickets
        const ticketsRes = await ticketAPI.getAll({}, 100, 0);
        const allTickets = ticketsRes.data.data;

        // Calculate metrics
        const totalTickets = ticketsRes.data.pagination.total;
        const pendingTickets = allTickets.filter((t) => t.status === 'pending').length;
        const completedTickets = allTickets.filter((t) => t.status === 'completed').length;

        // Fetch invoices for revenue
        const invoicesRes = await invoiceAPI.getAll({ payment_status: 'paid' }, 100, 0);
        const revenue = invoicesRes.data.data.reduce((sum, inv) => sum + parseFloat(inv.total_amount), 0);

        setMetrics({
          totalTickets,
          pendingTickets,
          completedTickets,
          revenue,
        });

        // Set recent tickets (first 5)
        setRecentTickets(allTickets.slice(0, 5));
      } catch (error) {
        toast.error('Failed to load dashboard data');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-full">Loading dashboard...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back! Here's your service overview.</p>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <DashboardCard
            title="Total Tickets"
            value={metrics.totalTickets}
            icon={BarChart3}
            color="blue"
          />
          <DashboardCard
            title="Pending Services"
            value={metrics.pendingTickets}
            icon={Clock}
            color="yellow"
          />
          <DashboardCard
            title="Completed Services"
            value={metrics.completedTickets}
            icon={CheckCircle}
            color="green"
          />
          <DashboardCard
            title="Revenue"
            value={`Rs.${metrics.revenue.toFixed(2)}`}
            icon={DollarSign}
            color="purple"
          />
        </div>

        {/* Recent Tickets */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Tickets</h2>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Customer</th>
                  <th>Device</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.length > 0 ? (
                  recentTickets.map((ticket) => (
                    <tr key={ticket.id}>
                      <td className="font-semibold">#{ticket.id}</td>
                      <td>{ticket.customer_name}</td>
                      <td>{ticket.device_name || 'N/A'}</td>
                      <td>
                        <span className={`badge badge-${ticket.status === 'pending' ? 'warning' : ticket.status === 'completed' ? 'success' : 'info'}`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${ticket.priority === 'high' ? 'danger' : ticket.priority === 'medium' ? 'warning' : 'info'}`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td>{new Date(ticket.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-4 text-gray-500">
                      No tickets found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
