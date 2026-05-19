// src/services/api.js - API Service Configuration and Clients
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to attach token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or unauthorized
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// =====================================================
// AUTHENTICATION API
// =====================================================
export const authAPI = {
  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response;
  },

  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response;
  },

  logout: async () => {
    localStorage.removeItem('token');
  },
};

// =====================================================
// CUSTOMERS API
// =====================================================
export const customerAPI = {
  getAll: async (search = '', limit = 10, offset = 0) => {
    const response = await apiClient.get('/customers', {
      params: { search, limit, offset },
    });
    return response;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/customers/${id}`);
    return response;
  },

  create: async (customerData) => {
    const response = await apiClient.post('/customers', customerData);
    return response;
  },

  update: async (id, customerData) => {
    const response = await apiClient.put(`/customers/${id}`, customerData);
    return response;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/customers/${id}`);
    return response;
  },
};

// =====================================================
// DEVICES API
// =====================================================
export const deviceAPI = {
  getAll: async (filters = {}, limit = 10, offset = 0) => {
    const response = await apiClient.get('/devices', {
      params: { ...filters, limit, offset },
    });
    return response;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/devices/${id}`);
    return response;
  },

  create: async (deviceData) => {
    const response = await apiClient.post('/devices', deviceData);
    return response;
  },

  update: async (id, deviceData) => {
    const response = await apiClient.put(`/devices/${id}`, deviceData);
    return response;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/devices/${id}`);
    return response;
  },
};

// =====================================================
// TICKETS API
// =====================================================
export const ticketAPI = {
  getAll: async (filters = {}, limit = 10, offset = 0) => {
    const response = await apiClient.get('/tickets', {
      params: { ...filters, limit, offset },
    });
    return response;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/tickets/${id}`);
    return response;
  },

  create: async (ticketData) => {
    const response = await apiClient.post('/tickets', ticketData);
    return response;
  },

  update: async (id, ticketData) => {
    const response = await apiClient.put(`/tickets/${id}`, ticketData);
    return response;
  },

  updateStatus: async (id, status) => {
    const response = await apiClient.put(`/tickets/${id}/status`, { status });
    return response;
  },

  assignTechnician: async (id, technician_id) => {
    const response = await apiClient.patch(`/tickets/${id}/technician`, { technician_id });
    return response;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/tickets/${id}`);
    return response;
  },
};

// =====================================================
// USERS API (For managing technicians)
// =====================================================
export const userAPI = {
  getAll: async (role = '', limit = 10, offset = 0) => {
    const response = await apiClient.get('/users', {
      params: { role, limit, offset },
    });
    return response;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/users/${id}`);
    return response;
  },

  create: async (userData) => {
    const response = await apiClient.post('/users', userData);
    return response;
  },

  update: async (id, userData) => {
    const response = await apiClient.put(`/users/${id}`, userData);
    return response;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/users/${id}`);
    return response;
  },
};

// =====================================================
// PRODUCTS API
// =====================================================
export const productAPI = {
  getAll: async (filters = {}, limit = 1000, offset = 0) => {
    const response = await apiClient.get('/products', {
      params: { ...filters, limit, offset },
    });
    return response;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/products/${id}`);
    return response;
  },

  create: async (productData) => {
    const response = await apiClient.post('/products', productData);
    return response;
  },

  update: async (id, productData) => {
    const response = await apiClient.put(`/products/${id}`, productData);
    return response;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/products/${id}`);
    return response;
  },
};

// =====================================================
// INVOICES API
// =====================================================
export const invoiceAPI = {
  getAll: async (filters = {}, limit = 10, offset = 0) => {
    const response = await apiClient.get('/invoices', {
      params: { ...filters, limit, offset },
    });
    return response;
  },

  getById: async (id) => {
    const response = await apiClient.get(`/invoices/${id}`);
    return response;
  },

  create: async (invoiceData) => {
    const response = await apiClient.post('/invoices', invoiceData);
    return response;
  },

  update: async (id, invoiceData) => {
    const response = await apiClient.put(`/invoices/${id}`, invoiceData);
    return response;
  },

  updatePaymentStatus: async (id, payment_status) => {
    const response = await apiClient.patch(`/invoices/${id}/payment-status`, { 
      payment_status 
    });
    return response;
  },

  downloadPDF: async (id) => {
    const response = await apiClient.get(`/invoices/${id}/pdf`, {
      responseType: 'blob',
    });
    return response;
  },

  delete: async (id) => {
    const response = await apiClient.delete(`/invoices/${id}`);
    return response;
  },
};

// =====================================================
// AUDIT LOGS API
// =====================================================
export const auditAPI = {
  getAll: async (filters = {}, limit = 10, offset = 0) => {
    const response = await apiClient.get('/audit-logs', {
      params: { ...filters, limit, offset },
    });
    return response;
  },
};

export default apiClient;
