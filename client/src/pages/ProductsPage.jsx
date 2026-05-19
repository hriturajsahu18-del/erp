// src/pages/ProductsPage.jsx - Products Management Page
import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../layouts/AdminLayout';
import { productAPI } from '../services/api';
import { useToast } from '../hooks/useToast';
import { Plus, Trash2, Edit2, ChevronLeft, ChevronRight, X } from 'lucide-react';

export const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ limit: 10, offset: 0, total: 0 });
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [filters, setFilters] = useState({ category: '', status: 'active' });
  const [newProduct, setNewProduct] = useState({
    name: '',
    description: '',
    category: 'service',
    unit_price: 0,
    tax_rate: 10,
    status: 'active',
  });
  const toast = useToast();

  useEffect(() => {
    fetchProducts();
  }, [filters, pagination.offset]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await productAPI.getAll(filters, pagination.limit, pagination.offset);
      setProducts(res.data.data || []);
      setPagination((prev) => ({ ...prev, total: res.data.pagination?.total || 0 }));
    } catch (error) {
      toast.error('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.unit_price) {
      toast.error('Name and price are required');
      return;
    }
    try {
      await productAPI.create(newProduct);
      toast.success('Product created successfully');
      setShowCreateModal(false);
      setNewProduct({
        name: '',
        description: '',
        category: 'service',
        unit_price: 0,
        tax_rate: 10,
        status: 'active',
      });
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create product');
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct.name || !editingProduct.unit_price) {
      toast.error('Name and price are required');
      return;
    }
    try {
      await productAPI.update(editingProduct.id, editingProduct);
      toast.success('Product updated successfully');
      setShowEditModal(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  const openEditModal = (product) => {
    setEditingProduct({ ...product });
    setShowEditModal(true);
  };

  const handleCloseCreateModal = () => {
    setShowCreateModal(false);
    setNewProduct({
      name: '',
      description: '',
      category: 'service',
      unit_price: 0,
      tax_rate: 10,
      status: 'active',
    });
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setEditingProduct(null);
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit);
  const categoryLabels = { service: 'Service', amc: 'AMC', product: 'Product' };
  const categoryColors = { service: 'bg-blue-100 text-blue-800', amc: 'bg-purple-100 text-purple-800', product: 'bg-green-100 text-green-800' };

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Products & Services</h1>
            <p className="text-gray-500 mt-1">Manage products, services, and AMC items for billing.</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={20} /> Add Product
          </button>
        </div>

        {/* Filters */}
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <select
              className="input-field"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All Categories</option>
              <option value="service">Service</option>
              <option value="amc">AMC</option>
              <option value="product">Product</option>
            </select>
            <select
              className="input-field"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Products Table */}
        <div className="card">
          {loading ? (
            <div className="py-8 text-center text-gray-500">Loading products...</div>
          ) : (
            <>
              <div className="table-responsive">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Tax Rate</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length > 0 ? (
                      products.map((product) => (
                        <tr key={product.id}>
                          <td className="font-semibold">{product.name}</td>
                          <td>
                            <span className={`badge ${categoryColors[product.category]}`}>
                              {categoryLabels[product.category]}
                            </span>
                          </td>
                          <td className="font-bold">Rs.{parseFloat(product.unit_price).toFixed(2)}</td>
                          <td>{product.tax_rate}%</td>
                          <td>
                            <span className={`badge ${product.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                              {product.status}
                            </span>
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <button
                                onClick={() => openEditModal(product)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Edit2 size={18} />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-4 text-gray-500">
                          No products found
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
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Add New Product</h2>
                <button
                  onClick={handleCloseCreateModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleCreateProduct} className="space-y-4">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="input-field"
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    required
                  >
                    <option value="service">Service</option>
                    <option value="amc">AMC</option>
                    <option value="product">Product</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Unit Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={newProduct.unit_price}
                    onChange={(e) => setNewProduct({ ...newProduct, unit_price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={newProduct.tax_rate}
                    onChange={(e) => setNewProduct({ ...newProduct, tax_rate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="input-field h-20"
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    Add Product
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseCreateModal}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {showEditModal && editingProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Edit Product</h2>
                <button
                  onClick={handleCloseEditModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleEditProduct} className="space-y-4">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    className="input-field"
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    required
                  >
                    <option value="service">Service</option>
                    <option value="amc">AMC</option>
                    <option value="product">Product</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Unit Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={editingProduct.unit_price}
                    onChange={(e) => setEditingProduct({ ...editingProduct, unit_price: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="input-field"
                    value={editingProduct.tax_rate}
                    onChange={(e) => setEditingProduct({ ...editingProduct, tax_rate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    className="input-field"
                    value={editingProduct.status}
                    onChange={(e) => setEditingProduct({ ...editingProduct, status: e.target.value })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="input-field h-20"
                    value={editingProduct.description}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <button type="submit" className="btn-primary flex-1">
                    Update Product
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseEditModal}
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
