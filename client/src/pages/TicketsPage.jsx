// src/pages/TicketsPage.jsx - Tickets Management Page
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { ticketAPI, deviceAPI, customerAPI, userAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { Plus, Edit2, Trash2, ChevronLeft, ChevronRight, AlertTriangle, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export const TicketsPage = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    customer_id: '',
    date_from: '',
    date_to: '',
  });
  const [pagination, setPagination] = useState({ limit: 10, offset: 0, total: 0 });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTicketForAssign, setSelectedTicketForAssign] = useState(null);
  const [newTicket, setNewTicket] = useState({
    customer_id: '',
    device_id: '',
    issue_description: '',
    priority: 'medium',
    technician_id: '',
  });
  
  // States for customer/device/technician selection
  const [customers, setCustomers] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [customerSearch, setCustomerSearch] = useState('');
  const [technicianSearch, setTechnicianSearch] = useState('');
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [showTechnicianDropdown, setShowTechnicianDropdown] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedTechnician, setSelectedTechnician] = useState(null);
  const [customerDevices, setCustomerDevices] = useState([]);
  const [loadingDevices, setLoadingDevices] = useState(false);
  
  const toast = useToast();

  useEffect(() => {
    fetchTickets();
    fetchCustomers();
    fetchTechnicians();
  }, [filters, pagination.offset]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await ticketAPI.getAll(filters, pagination.limit, pagination.offset);
      setTickets(res.data.data);
      setPagination((prev) => ({...prev, total: res.data.pagination.total}));
    } catch (error) {
      toast.error('Failed to fetch tickets');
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

  const fetchTechnicians = async () => {
    try {
      const res = await userAPI.getAll('technician', 1000, 0);
      setTechnicians(res.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch technicians');
    }
  };

  const fetchCustomerDevices = async (customerId) => {
    try {
      setLoadingDevices(true);
      const res = await deviceAPI.getAll({ customer_id: customerId }, 1000, 0);
      setCustomerDevices(res.data.data || []);
    } catch (error) {
      toast.error('Failed to fetch devices for customer');
      setCustomerDevices([]);
    } finally {
      setLoadingDevices(false);
    }
  };

  const handleSelectCustomer = (customer) => {
    setSelectedCustomer(customer);
    setNewTicket({
      ...newTicket,
      customer_id: customer.id,
      device_id: '',
    });
    setShowCustomerDropdown(false);
    setCustomerSearch('');
    fetchCustomerDevices(customer.id);
  };

  const handleSelectTechnician = (technician) => {
    setSelectedTechnician(technician);
    setNewTicket({
      ...newTicket,
      technician_id: technician.id,
    });
    setShowTechnicianDropdown(false);
    setTechnicianSearch('');
  };

  const handleSelectTechnicianForAssign = (technician) => {
    if (selectedTicketForAssign) {
      handleAssignTechnician(selectedTicketForAssign.id, technician.id);
    }
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
    customer.email.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const filteredTechnicians = technicians.filter((tech) =>
    tech.name.toLowerCase().includes(technicianSearch.toLowerCase()) ||
    tech.email.toLowerCase().includes(technicianSearch.toLowerCase())
  );

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!newTicket.customer_id) {
      toast.error('Please select a customer');
      return;
    }
    try {
      await ticketAPI.create(newTicket);
      toast.success('Ticket created successfully');
      setShowCreateModal(false);
      setNewTicket({ customer_id: '', device_id: '', issue_description: '', priority: 'medium', technician_id: '' });
      setSelectedCustomer(null);
      setSelectedTechnician(null);
      setCustomerDevices([]);
      fetchTickets();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create ticket');
    }
  };

  const handleAssignTechnician = async (ticketId, technicianId) => {
    try {
      await ticketAPI.assignTechnician(ticketId, technicianId);
      toast.success('Technician assigned successfully');
      setShowAssignModal(false);
      setSelectedTicketForAssign(null);
      setTechnicianSearch('');
      setShowTechnicianDropdown(false);
      fetchTickets();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to assign technician');
    }
  };

  const handleDeleteTicket = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    try {
      await ticketAPI.delete(id);
      toast.success('Ticket deleted');
      fetchTickets();
    } catch (error) {
      toast.error('Failed to delete ticket');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await ticketAPI.updateStatus(id, status);
      toast.success('Ticket status updated');
      fetchTickets();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setNewTicket({ customer_id: '', device_id: '', issue_description: '', priority: 'medium', technician_id: '' });
    setSelectedCustomer(null);
    setSelectedTechnician(null);
    setCustomerDevices([]);
    setCustomerSearch('');
    setTechnicianSearch('');
    setShowCustomerDropdown(false);
    setShowTechnicianDropdown(false);
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Service Tickets</h1>
            <p className="text-gray-500 mt-1">Manage and track service requests.</p>
          </div>
          {user?.role === 'admin' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={20} /> New Ticket
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <select
              className="input-field"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select
              className="input-field"
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            >
              <option value="">All Priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <input
              type="date"
              className="input-field"
              value={filters.date_from}
              onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
              placeholder="From Date"
            />
            <input
              type="date"
              className="input-field"
              value={filters.date_to}
              onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
              placeholder="To Date"
            />
            <button
              onClick={() => setFilters({ status: '', priority: '', customer_id: '', date_from: '', date_to: '' })}
              className="btn-secondary"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Tickets Table */}
        <div className="card">
          {loading ? (
            <div className="py-8 text-center text-gray-500">Loading tickets...</div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Device</th>
                      <th>Technician</th>
                      <th>Issue</th>
                      <th>Status</th>
                      <th>Priority</th>
                      <th>Warranty</th>
                      <th>Created</th>
                      {user?.role === 'admin' && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {tickets.length > 0 ? (
                      tickets.map((ticket) => (
                        <tr key={ticket.id}>
                          <td className="font-semibold">#{ticket.id}</td>
                          <td>{ticket.customer_name}</td>
                          <td>{ticket.device_name || 'N/A'}</td>
                          <td>
                            {ticket.technician_name ? (
                              <span className="badge badge-success">{ticket.technician_name}</span>
                            ) : user?.role === 'admin' ? (
                              <button
                                onClick={() => {
                                  setSelectedTicketForAssign(ticket);
                                  setShowAssignModal(true);
                                }}
                                className="text-blue-600 hover:text-blue-800 text-sm"
                              >
                                Assign
                              </button>
                            ) : (
                              <span className="text-gray-500 text-sm">Unassigned</span>
                            )}
                          </td>
                          <td className="max-w-xs truncate">{ticket.issue_description}</td>
                          <td>
                            <select
                              value={ticket.status}
                              onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                              className="text-xs px-2 py-1 border rounded bg-white"
                            >
                              <option value="pending">Pending</option>
                              <option value="in_progress">In Progress</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td>
                            <span className={`badge badge-${ticket.priority === 'high' ? 'danger' : ticket.priority === 'medium' ? 'warning' : 'info'}`}>
                              {ticket.priority}
                            </span>
                          </td>
                          <td>
                            {ticket.warranty_expired && (
                              <span className="text-red-600 flex items-center gap-1 text-xs">
                                <AlertTriangle size={14} /> Expired
                              </span>
                            )}
                            {!ticket.warranty_expired && ticket.warranty_status && (
                              <span className="text-green-600 text-xs">{ticket.warranty_status}</span>
                            )}
                          </td>
                          <td>{new Date(ticket.created_at).toLocaleDateString()}</td>
                          {user?.role === 'admin' && (
                            <td>
                              <button
                                onClick={() => handleDeleteTicket(ticket.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 size={18} />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="10" className="text-center py-4 text-gray-500">
                          No tickets found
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
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Create New Ticket</h2>
                <button
                  onClick={handleCloseModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreateTicket} className="space-y-4">
                {/* Customer Selection */}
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
                          placeholder="Search by name or email..."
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
                                {customer.phone && (
                                  <div className="text-xs text-gray-500">{customer.phone}</div>
                                )}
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

                {/* Devices for Selected Customer */}
                {selectedCustomer && (
                  <div className="form-group">
                    <label className="form-label">Device (Optional)</label>
                    {loadingDevices ? (
                      <div className="text-gray-500 text-sm">Loading devices...</div>
                    ) : customerDevices.length > 0 ? (
                      <>
                        <select
                          className="input-field"
                          value={newTicket.device_id}
                          onChange={(e) => setNewTicket({ ...newTicket, device_id: e.target.value })}
                        >
                          <option value="">-- Select a device --</option>
                          {customerDevices.map((device) => (
                            <option key={device.id} value={device.id}>
                              {device.device_name} (SN: {device.serial_number})
                            </option>
                          ))}
                        </select>
                        <div className="mt-2 p-3 bg-blue-50 rounded text-xs text-blue-700 space-y-1">
                          {customerDevices.map((device) => (
                            <div key={device.id} className="flex justify-between">
                              <span>{device.device_name}</span>
                              <span className={`font-semibold ${device.status === 'under_warranty' ? 'text-green-600' : 'text-red-600'}`}>
                                {device.status === 'under_warranty' ? '✓ Covered' : '✗ Expired'}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-gray-500 text-sm p-3 bg-gray-50 rounded">
                        No devices registered for this customer
                      </div>
                    )}
                  </div>
                )}

                {/* Issue Description */}
                <div className="form-group">
                  <label className="form-label">Issue Description *</label>
                  <textarea
                    className="input-field h-24"
                    value={newTicket.issue_description}
                    onChange={(e) => setNewTicket({ ...newTicket, issue_description: e.target.value })}
                    required
                    placeholder="Describe the issue..."
                  />
                </div>

                {/* Priority */}
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    className="input-field"
                    value={newTicket.priority}
                    onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                {/* Technician Assignment (Optional) */}
                <div className="form-group">
                  <label className="form-label">Assign Technician (Optional)</label>
                  <div className="relative">
                    <div
                      onClick={() => setShowTechnicianDropdown(!showTechnicianDropdown)}
                      className="input-field cursor-pointer bg-gray-50 flex items-center justify-between"
                    >
                      <span>
                        {selectedTechnician ? selectedTechnician.name : 'Select a technician...'}
                      </span>
                      <span className="text-gray-500">▼</span>
                    </div>
                    
                    {showTechnicianDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10">
                        <input
                          type="text"
                          placeholder="Search technician..."
                          className="w-full px-3 py-2 border-b focus:outline-none"
                          value={technicianSearch}
                          onChange={(e) => setTechnicianSearch(e.target.value)}
                          autoFocus
                        />
                        <div className="max-h-64 overflow-y-auto">
                          {filteredTechnicians.length > 0 ? (
                            filteredTechnicians.map((tech) => (
                              <div
                                key={tech.id}
                                onClick={() => handleSelectTechnician(tech)}
                                className="px-3 py-2 hover:bg-green-100 cursor-pointer border-b last:border-b-0"
                              >
                                <div className="font-semibold text-sm">{tech.name}</div>
                                <div className="text-xs text-gray-500">{tech.email}</div>
                              </div>
                            ))
                          ) : (
                            <div className="px-3 py-2 text-gray-500 text-sm">No technicians found</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-2 pt-4">
                  <button type="submit" className="btn-primary flex-1">Create Ticket</button>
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

        {/* Assign Technician Modal */}
        {showAssignModal && selectedTicketForAssign && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Assign Technician</h2>
                <button
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedTicketForAssign(null);
                    setTechnicianSearch('');
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <p className="text-gray-600 mb-4">
                Ticket #{selectedTicketForAssign.id} - {selectedTicketForAssign.customer_name}
              </p>
              <div className="relative">
                <div
                  onClick={() => setShowTechnicianDropdown(!showTechnicianDropdown)}
                  className="input-field cursor-pointer bg-gray-50 flex items-center justify-between mb-4"
                >
                  <span>Select a technician...</span>
                  <span className="text-gray-500">▼</span>
                </div>
                
                {showTechnicianDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-300 rounded-lg shadow-lg z-10 mb-4">
                    <input
                      type="text"
                      placeholder="Search technician..."
                      className="w-full px-3 py-2 border-b focus:outline-none"
                      value={technicianSearch}
                      onChange={(e) => setTechnicianSearch(e.target.value)}
                      autoFocus
                    />
                    <div className="max-h-64 overflow-y-auto">
                      {filteredTechnicians.length > 0 ? (
                        filteredTechnicians.map((tech) => (
                          <div
                            key={tech.id}
                            onClick={() => handleSelectTechnicianForAssign(tech)}
                            className="px-3 py-2 hover:bg-green-100 cursor-pointer border-b last:border-b-0"
                          >
                            <div className="font-semibold text-sm">{tech.name}</div>
                            <div className="text-xs text-gray-500">{tech.email}</div>
                          </div>
                        ))
                      ) : (
                        <div className="px-3 py-2 text-gray-500 text-sm">No technicians found</div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedTicketForAssign(null);
                  setTechnicianSearch('');
                  setShowTechnicianDropdown(false);
                }}
                className="btn-secondary w-full"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
