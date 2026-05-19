// src/pages/TechnicianDashboard.jsx - Technician Dashboard Page
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { ticketAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { useAuth } from '../hooks/useAuth';
import { Wrench, AlertCircle } from 'lucide-react';

export const TechnicianDashboard = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState({ pending: [], inProgress: [], completed: [] });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        const res = await ticketAPI.getAll({ technician_id: user.userId }, 100, 0);
        const allTickets = res.data.data;

        // Group by status for the technician
        setTickets({
          pending: allTickets.filter((t) => t.status === 'pending'),
          inProgress: allTickets.filter((t) => t.status === 'in_progress'),
          completed: allTickets.filter((t) => t.status === 'completed'),
        });
      } catch (error) {
        toast.error('Failed to load tickets');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      await ticketAPI.updateStatus(ticketId, newStatus);
      toast.success('Ticket status updated');
      // Refresh tickets
      const res = await ticketAPI.getAll({}, 100, 0);
      const allTickets = res.data.data;
      setTickets({
        pending: allTickets.filter((t) => t.status === 'pending'),
        inProgress: allTickets.filter((t) => t.status === 'in_progress'),
        completed: allTickets.filter((t) => t.status === 'completed'),
      });
    } catch (error) {
      toast.error('Failed to update ticket status');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-full">Loading your tasks...</div>
      </AdminLayout>
    );
  }

  const TaskCard = ({ ticket }) => (
    <div className="card mb-3 border-l-4 border-blue-500">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500">Ticket #{ticket.id}</p>
          <p className="font-semibold text-gray-800 mt-1">{ticket.issue_description.substring(0, 50)}...</p>
          <p className="text-sm text-gray-600 mt-2">
            <span className="font-medium">Customer:</span> {ticket.customer_name}
          </p>
          {ticket.device_name && (
            <p className="text-sm text-gray-600">
              <span className="font-medium">Device:</span> {ticket.device_name}
            </p>
          )}
          {ticket.warranty_expired && (
            <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
              <AlertCircle size={14} /> Warranty Expired
            </p>
          )}
        </div>
        <div className="ml-4">
          <span className={`badge badge-${ticket.priority === 'high' ? 'danger' : ticket.priority === 'medium' ? 'warning' : 'info'}`}>
            {ticket.priority}
          </span>
        </div>
      </div>
      {ticket.status === 'pending' && (
        <>
          {ticket.technician_id && ticket.technician_id !== user.userId ? (
            <div className="mt-3 text-sm text-gray-600">
              Assigned to {ticket.technician_name || 'another technician'}
            </div>
          ) : (
            <button
              onClick={() => handleStatusChange(ticket.id, 'in_progress')}
              className="mt-3 px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            >
              {ticket.technician_id ? 'Resume Work' : 'Claim Ticket'}
            </button>
          )}
        </>
      )}
      {ticket.status === 'in_progress' && (
        <button
          onClick={() => handleStatusChange(ticket.id, 'completed')}
          className="mt-3 px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition"
        >
          Mark Complete
        </button>
      )}
    </div>
  );

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
          <p className="text-gray-500 mt-1">Manage your assigned service tickets.</p>
        </div>

        {/* Task Board */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Pending */}
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Wrench size={20} /> Pending ({tickets.pending.length})
            </h3>
            <div className="space-y-2">
              {tickets.pending.length > 0 ? (
                tickets.pending.map((ticket) => <TaskCard key={ticket.id} ticket={ticket} />)
              ) : (
                <p className="text-gray-500 text-sm">No pending tasks</p>
              )}
            </div>
          </div>

          {/* In Progress */}
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Wrench size={20} className="text-yellow-500" /> In Progress ({tickets.inProgress.length})
            </h3>
            <div className="space-y-2">
              {tickets.inProgress.length > 0 ? (
                tickets.inProgress.map((ticket) => <TaskCard key={ticket.id} ticket={ticket} />)
              ) : (
                <p className="text-gray-500 text-sm">No in-progress tasks</p>
              )}
            </div>
          </div>

          {/* Completed */}
          <div className="bg-white rounded-lg p-4">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Wrench size={20} className="text-green-500" /> Completed ({tickets.completed.length})
            </h3>
            <div className="space-y-2">
              {tickets.completed.length > 0 ? (
                tickets.completed.map((ticket) => (
                  <div key={ticket.id} className="card opacity-60">
                    <p className="text-sm font-semibold text-gray-700">#{ticket.id}</p>
                    <p className="text-xs text-gray-500 mt-1">{ticket.issue_description.substring(0, 40)}...</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">No completed tasks</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
