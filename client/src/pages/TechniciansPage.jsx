// src/pages/TechniciansPage.jsx - Technicians Management Page
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { userAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { Plus, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const TechniciansPage = () => {
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ limit: 10, offset: 0, total: 0 });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTechnician, setNewTechnician] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const toast = useToast();

  useEffect(() => {
    fetchTechnicians();
  }, [pagination.offset]);

  const fetchTechnicians = async () => {
    try {
      setLoading(true);
      const res = await userAPI.getAll('technician', pagination.limit, pagination.offset);
      setTechnicians(res.data.data || []);
      setPagination((prev) => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (error) {
      toast.error('Failed to fetch technicians');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTechnician = async (e) => {
    e.preventDefault();
    if (!newTechnician.name || !newTechnician.email || !newTechnician.password) {
      toast.error('Name, email, and password are required');
      return;
    }
    try {
      await userAPI.create({
        ...newTechnician,
        role: 'technician',
      });
      toast.success('Technician added successfully');
      setShowCreateModal(false);
      setNewTechnician({ name: '', email: '', phone: '', password: '' });
      fetchTechnicians();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add technician');
    }
  };

  const handleDeleteTechnician = async (id) => {
    if (!window.confirm('Are you sure you want to delete this technician?')) return;
    try {
      await userAPI.delete(id);
      toast.success('Technician deleted');
      fetchTechnicians();
    } catch (error) {
      toast.error('Failed to delete technician');
    }
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setNewTechnician({ name: '', email: '', phone: '', password: '' });
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Technicians</h1>
            <p className="text-gray-500 mt-1">Manage service technicians and support staff.</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} /> Add Technician
          </button>
        </div>

        {/* Technicians Table */}
        <div className="card">
          {loading ? (
            <div className="py-8 text-center text-gray-500">Loading technicians...</div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {technicians.length > 0 ? (
                      technicians.map((technician) => (
                        <tr key={technician.id}>
                          <td className="font-semibold">{technician.name}</td>
                          <td>{technician.email}</td>
                          <td>
                            <span className="badge badge-info">{technician.role}</span>
                          </td>
                          <td>{new Date(technician.created_at).toLocaleDateString()}</td>
                          <td>
                            <button
                              onClick={() => handleDeleteTechnician(technician.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-gray-500">
                          No technicians found. Add one to get started.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-600">
                    Showing {pagination.offset + 1} to{' '}
                    {Math.min(pagination.offset + pagination.limit, pagination.total)} of{' '}
                    {pagination.total}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        setPagination({
                          ...pagination,
                          offset: Math.max(0, pagination.offset - pagination.limit),
                        })
                      }
                      disabled={pagination.offset === 0}
                      className="p-2 border rounded disabled:opacity-50"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <span className="px-3 py-2">
                      {Math.floor(pagination.offset / pagination.limit) + 1} / {totalPages}
                    </span>
                    <button
                      onClick={() =>
                        setPagination({
                          ...pagination,
                          offset: pagination.offset + pagination.limit,
                        })
                      }
                      disabled={pagination.offset + pagination.limit >= pagination.total}
                      className="p-2 border rounded disabled:opacity-50"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Add New Technician</h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreateTechnician} className="space-y-4">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={newTechnician.name}
                    onChange={(e) =>
                      setNewTechnician({ ...newTechnician, name: e.target.value })
                    }
                    placeholder="John Smith"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    className="input-field"
                    value={newTechnician.email}
                    onChange={(e) =>
                      setNewTechnician({ ...newTechnician, email: e.target.value })
                    }
                    placeholder="john@itsm.local"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    className="input-field"
                    value={newTechnician.phone}
                    onChange={(e) =>
                      setNewTechnician({ ...newTechnician, phone: e.target.value })
                    }
                    placeholder="+1-555-0000"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Password *</label>
                  <input
                    type="password"
                    className="input-field"
                    value={newTechnician.password}
                    onChange={(e) =>
                      setNewTechnician({ ...newTechnician, password: e.target.value })
                    }
                    placeholder="••••••••"
                    required
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    Add Technician
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
