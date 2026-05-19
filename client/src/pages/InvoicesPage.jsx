// src/pages/InvoicesPage.jsx - Invoices Management Page
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { customerAPI, invoiceAPI, productAPI, ticketAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { Plus, Download, Trash2, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const InvoicesPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    payment_status: '',
    date_from: '',
    date_to: '',
  });
  const [pagination, setPagination] = useState({ limit: 10, offset: 0, total: 0 });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newInvoice, setNewInvoice] = useState({
    customer_id: '',
    ticket_id: '',
    billing_type: 'service',
    line_items: [{ product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 10, item_type: 'service' }],
    notes: '',
  });
  const toast = useToast();

  useEffect(() => {
    fetchInvoices();
    fetchProducts();
    fetchCustomers();
  }, [filters, pagination.offset]);

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await invoiceAPI.getAll(filters, pagination.limit, pagination.offset);
      setInvoices(res.data.data);
      setPagination((prev) => ({...prev, total: res.data.pagination.total}));
    } catch (error) {
      toast.error('Failed to fetch invoices');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await customerAPI.getAll('', 1000, 0);
      setCustomers(res.data.data || []);
    } catch (error) {
      console.error('Failed to fetch customers');
    }
  };

  const fetchTicketsByCustomer = async (customerId) => {
    try {
      const res = await ticketAPI.getAll({ customer_id: customerId }, 1000, 0);
      setTickets(res.data.data || []);
    } catch (error) {
      console.error('Failed to fetch tickets for customer');
    }
  };

  const handleCustomerSelect = (customerId) => {
    setNewInvoice({
      ...newInvoice,
      customer_id: customerId,
      ticket_id: '',
    });
    setTickets([]);
    if (customerId) {
      fetchTicketsByCustomer(customerId);
    }
  };

  const handleTicketSelect = (ticketId) => {
    setNewInvoice({
      ...newInvoice,
      ticket_id: ticketId,
    });
  };

  const fetchProducts = async () => {
    try {
      const res = await productAPI.getAll({ status: 'active' }, 1000, 0);
      setProducts(res.data.data || []);
    } catch (error) {
      console.error('Failed to fetch products');
    }
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    try {
      await invoiceAPI.create(newInvoice);
      toast.success('Invoice created successfully');
      setShowCreateModal(false);
      setNewInvoice({
        customer_id: '',
        ticket_id: '',
        billing_type: 'service',
        line_items: [{ product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 10, item_type: 'service' }],
        notes: '',
      });
      setTickets([]);
      fetchInvoices();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create invoice');
    }
  };

  const handleDownloadPDF = async (id) => {
    try {
      const response = await invoiceAPI.downloadPDF(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      toast.success('Invoice downloaded');
    } catch (error) {
      toast.error('Failed to download PDF');
    }
  };

  const handleUpdatePaymentStatus = async (id, status) => {
    try {
      await invoiceAPI.updatePaymentStatus(id, status);
      toast.success('Payment status updated');
      fetchInvoices();
    } catch (error) {
      toast.error('Failed to update payment status');
    }
  };

  const handleDeleteInvoice = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;
    try {
      await invoiceAPI.delete(id);
      toast.success('Invoice deleted');
      fetchInvoices();
    } catch (error) {
      toast.error('Failed to delete invoice');
    }
  };

  const addLineItem = () => {
    setNewInvoice({
      ...newInvoice,
      line_items: [...newInvoice.line_items, { product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 10, item_type: 'service' }],
    });
  };

  const updateLineItem = (index, field, value) => {
    const updated = [...newInvoice.line_items];
    updated[index][field] = value;
    setNewInvoice({ ...newInvoice, line_items: updated });
  };

  const removeLineItem = (index) => {
    const updated = newInvoice.line_items.filter((_, i) => i !== index);
    setNewInvoice({ ...newInvoice, line_items: updated });
  };

  const handleProductSelect = (index, productId) => {
    const product = products.find(p => p.id === parseInt(productId));
    if (product) {
      const updated = [...newInvoice.line_items];
      updated[index] = {
        ...updated[index],
        product_id: product.id,
        description: product.name,
        unit_price: product.unit_price,
        tax_rate: product.tax_rate,
        item_type: product.category,
      };
      setNewInvoice({ ...newInvoice, line_items: updated });
    }
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setNewInvoice({
      customer_id: '',
      ticket_id: '',
      billing_type: 'service',
      line_items: [{ product_id: '', description: '', quantity: 1, unit_price: 0, tax_rate: 10, item_type: 'service' }],
      notes: '',
    });
    setTickets([]);
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Invoices</h1>
            <p className="text-gray-500 mt-1">Manage and track customer invoices.</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} /> New Invoice
          </button>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              className="input-field"
              value={filters.payment_status}
              onChange={(e) => setFilters({ ...filters, payment_status: e.target.value })}
            >
              <option value="">All Payment Status</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              type="date"
              className="input-field"
              value={filters.date_from}
              onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
            />
            <input
              type="date"
              className="input-field"
              value={filters.date_to}
              onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
            />
          </div>
        </div>

        {/* Invoices Table */}
        <div className="card">
          {loading ? (
            <div className="py-8 text-center text-gray-500">Loading invoices...</div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Invoice #</th>
                      <th>Customer</th>
                      <th>Issue</th>
                      <th>Subtotal</th>
                      <th>Tax</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.length > 0 ? (
                      invoices.map((invoice) => (
                        <tr key={invoice.id}>
                          <td className="font-semibold">{invoice.invoice_number}</td>
                          <td>{invoice.customer_name}</td>
                          <td>{invoice.issue_description || '—'}</td>
                          <td>${parseFloat(invoice.subtotal).toFixed(2)}</td>
                          <td>${parseFloat(invoice.total_tax).toFixed(2)}</td>
                          <td className="font-bold">${parseFloat(invoice.total_amount).toFixed(2)}</td>
                          <td>
                            <select
                              value={invoice.payment_status}
                              onChange={(e) => handleUpdatePaymentStatus(invoice.id, e.target.value)}
                              className={`px-2 py-1 rounded text-xs text-white ${
                                invoice.payment_status === 'paid'
                                  ? 'bg-green-500'
                                  : invoice.payment_status === 'unpaid'
                                  ? 'bg-yellow-500'
                                  : 'bg-gray-500'
                              }`}
                            >
                              <option value="unpaid">Unpaid</option>
                              <option value="paid">Paid</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                          <td>{new Date(invoice.created_at).toLocaleDateString()}</td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleDownloadPDF(invoice.id)}
                                className="text-blue-600 hover:text-blue-800"
                                title="Download PDF"
                              >
                                <Download size={18} />
                              </button>
                              <button
                                onClick={() => handleDeleteInvoice(invoice.id)}
                                className="text-red-600 hover:text-red-800"
                                title="Delete"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="text-center py-4 text-gray-500">
                          No invoices found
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
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white rounded-lg p-6 max-w-3xl w-full my-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Create New Invoice</h2>
                <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreateInvoice} className="space-y-4 max-h-[80vh] overflow-y-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="form-group">
                    <label className="form-label">Customer *</label>
                    <select
                      className="input-field"
                      value={newInvoice.customer_id}
                      onChange={(e) => handleCustomerSelect(e.target.value)}
                      required
                    >
                      <option value="">Select customer</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>{customer.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Ticket *</label>
                    <select
                      className="input-field"
                      value={newInvoice.ticket_id}
                      onChange={(e) => handleTicketSelect(e.target.value)}
                      disabled={!newInvoice.customer_id}
                      required
                    >
                      <option value="">Select ticket</option>
                      {tickets.map((ticket) => (
                        <option key={ticket.id} value={ticket.id}>{ticket.issue_description}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Billing Type</label>
                    <select
                      className="input-field"
                      value={newInvoice.billing_type}
                      onChange={(e) => setNewInvoice({ ...newInvoice, billing_type: e.target.value })}
                    >
                      <option value="service">Service</option>
                      <option value="amc">AMC</option>
                      <option value="product">Product</option>
                      <option value="mixed">Mixed</option>
                    </select>
                  </div>
                </div>
                {newInvoice.ticket_id && (
                  <div className="rounded border bg-gray-50 p-4">
                    <p className="text-sm text-gray-700"><span className="font-semibold">Issue:</span> {tickets.find((ticket) => ticket.id === parseInt(newInvoice.ticket_id))?.issue_description || 'Selected ticket issue'}</p>
                  </div>
                )}

                {/* Line Items */}
                <div className="form-group">
                  <label className="form-label font-bold">Line Items *</label>
                  <div className="space-y-3 border rounded p-3 bg-gray-50">
                    {newInvoice.line_items.map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="grid grid-cols-6 gap-2">
                          <select
                            className="input-field col-span-2"
                            value={item.product_id}
                            onChange={(e) => handleProductSelect(index, e.target.value)}
                          >
                            <option value="">Select product...</option>
                            {products.map(p => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                          <input
                            type="text"
                            placeholder="Description"
                            className="input-field col-span-2"
                            value={item.description}
                            onChange={(e) => updateLineItem(index, 'description', e.target.value)}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => removeLineItem(index)}
                            className="text-red-600 hover:text-red-800 text-sm font-semibold"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-5 gap-2">
                          <input
                            type="number"
                            placeholder="Qty"
                            className="input-field"
                            value={item.quantity}
                            onChange={(e) => updateLineItem(index, 'quantity', parseInt(e.target.value))}
                            required
                          />
                          <input
                            type="number"
                            placeholder="Price"
                            className="input-field"
                            step="0.01"
                            value={item.unit_price}
                            onChange={(e) => updateLineItem(index, 'unit_price', parseFloat(e.target.value))}
                            required
                          />
                          <input
                            type="number"
                            placeholder="Tax %"
                            className="input-field"
                            step="0.01"
                            value={item.tax_rate}
                            onChange={(e) => updateLineItem(index, 'tax_rate', parseFloat(e.target.value))}
                          />
                          <select
                            className="input-field col-span-2"
                            value={item.item_type}
                            onChange={(e) => updateLineItem(index, 'item_type', e.target.value)}
                          >
                            <option value="service">Service</option>
                            <option value="amc">AMC</option>
                            <option value="product">Product</option>
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={addLineItem}
                    className="btn-secondary mt-2 text-sm"
                  >
                    + Add Line Item
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="input-field h-16"
                    value={newInvoice.notes}
                    onChange={(e) => setNewInvoice({ ...newInvoice, notes: e.target.value })}
                    placeholder="Optional notes..."
                  />
                </div>

                <div className="flex gap-2 sticky bottom-0 bg-white pt-4 border-t">
                  <button type="submit" className="btn-primary flex-1">Create Invoice</button>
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
