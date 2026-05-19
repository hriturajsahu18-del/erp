// src/pages/DevicesPage.jsx - Devices Management Page
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { deviceAPI, customerAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { Plus, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';

export const DevicesPage = () => {
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ limit: 10, offset: 0, total: 0 });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [newDevice, setNewDevice] = useState({
    customer_id: '',
    device_name: '',
    serial_number: '',
    warranty_expiry: '',
  });
  const toast = useToast();

  useEffect(() => {
    fetchDevices();
    fetchCustomers();
  }, [pagination.offset]);

  const fetchDevices = async () => {
    try {
      setLoading(true);
      const res = await deviceAPI.getAll({}, pagination.limit, pagination.offset);
      setDevices(res.data.data);
      setPagination((prev) => ({...prev, total: res.data.pagination.total}));
    } catch (error) {
      toast.error('Failed to fetch devices');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await customerAPI.getAll('', 1000, 0);
      setCustomers(res.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch customers');
    }
  };

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setNewDevice({ ...newDevice, customer_id: customer.id });
    setShowCustomerDropdown(false);
    setCustomerSearch('');
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    customer.email.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const handleCreateDevice = async (e) => {
    e.preventDefault();
    if (!newDevice.customer_id) {
      toast.error('Please select a customer');
      return;
    }
    try {
      await deviceAPI.create(newDevice);
      toast.success('Device created successfully');
      setShowCreateModal(false);
      setNewDevice({ customer_id: '', device_name: '', serial_number: '', warranty_expiry: '' });
      setSelectedCustomer(null);
      fetchDevices();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create device');
    }
  };

  const handleDeleteDevice = async (id) => {
    if (!window.confirm('Delete this device?')) return;
    try {
      await deviceAPI.delete(id);
      toast.success('Device deleted');
      fetchDevices();
    } catch (error) {
      toast.error('Failed to delete device');
    }
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setNewDevice({ customer_id: '', device_name: '', serial_number: '', warranty_expiry: '' });
    setSelectedCustomer(null);
    setCustomerSearch('');
    setShowCustomerDropdown(false);
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Devices</h1>
            <p className="text-gray-500 mt-1">Manage customer devices and equipment.</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} /> New Device
          </button>
        </div>

        {/* Devices Table */}
        <div className="card">
          {loading ? (
            <div className="py-8 text-center text-gray-500">Loading devices...</div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Device Name</th>
                      <th>Serial Number</th>
                      <th>Customer</th>
                      <th>Warranty Expiry</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {devices.length > 0 ? (
                      devices.map((device) => (
                        <tr key={device.id}>
                          <td className="font-semibold">{device.device_name}</td>
                          <td>{device.serial_number || '-'}</td>
                          <td>{device.customer_name}</td>
                          <td>
                            {device.warranty_expiry
                              ? new Date(device.warranty_expiry).toLocaleDateString()
                              : '-'}
                          </td>
                          <td>
                            <span className={`badge ${device.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                              {device.status}
                            </span>
                          </td>
                          <td>{new Date(device.created_at).toLocaleDateString()}</td>
                          <td>
                            <button
                              onClick={() => handleDeleteDevice(device.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-gray-500">
                          No devices found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-gray-600">
                  Showing {pagination.offset + 1} to {Math.min(pagination.offset + pagination.limit, pagination.total)} of {pagination.total}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPagination({ ...pagination, offset: Math.max(0, pagination.offset - pagination.limit) })}
                    disabled={pagination.offset === 0}
                    className="p-2 border rounded disabled:opacity-50"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="px-3 py-2">{Math.floor(pagination.offset / pagination.limit) + 1} / {totalPages}</span>
                  <button
                    onClick={() => setPagination({ ...pagination, offset: pagination.offset + pagination.limit })}
                    disabled={pagination.offset + pagination.limit >= pagination.total}
                    className="p-2 border rounded disabled:opacity-50"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Create Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <h2 className="text-xl font-bold mb-4">Create New Device</h2>
              <form onSubmit={handleCreateDevice} className="space-y-4">
                <div className="form-group">
                  <label className="form-label">Customer *</label>
                  <div className="relative">
                    <div
                      onClick={() => setShowCustomerDropdown(!showCustomerDropdown)}
                      className="input-field cursor-pointer bg-gray-50 flex items-center justify-between"
                    >
                      <span>
                        {selectedCustomer ? `${selectedCustomer.name} (${selectedCustomer.email})` : 'Select a customer...'}
                      </span>
                      <span className="text-gray-500">▼</span>
                    </div>
                    {showCustomerDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                        <input
                          type="text"
                          placeholder="Search by customer name or email..."
                          className="w-full px-3 py-2 border-b focus:outline-none"
                          value={customerSearch}
                          onChange={(e) => setCustomerSearch(e.target.value)}
                          autoFocus
                        />
                        <div className="max-h-64 overflow-y-auto">
                          {filteredCustomers.length > 0 ? (
                            filteredCustomers.map((customer) => (
                              <div
                                key={customer.id}
                                onClick={() => handleSelectCustomer(customer)}
                                className="px-3 py-2 hover:bg-blue-100 cursor-pointer border-b last:border-b-0"
                              >
                                <div className="font-semibold text-sm">{customer.name}</div>
                                <div className="text-xs text-gray-500">{customer.email}</div>
                              </div>
                            ))
                          ) : (
                            <div className="px-3 py-2 text-gray-500 text-sm">No customers found</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Device Name *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={newDevice.device_name}
                    onChange={(e) => setNewDevice({ ...newDevice, device_name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Serial Number</label>
                  <input
                    type="text"
                    className="input-field"
                    value={newDevice.serial_number}
                    onChange={(e) => setNewDevice({ ...newDevice, serial_number: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Warranty Expiry Date</label>
                  <input
                    type="date"
                    className="input-field"
                    value={newDevice.warranty_expiry}
                    onChange={(e) => setNewDevice({ ...newDevice, warranty_expiry: e.target.value })}
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary flex-1">Create</button>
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
