// src/slices/invoiceSlice.js - Invoice Management Slice
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  invoices: [],
  currentInvoice: null,
  loading: false,
  error: null,
  filters: {
    payment_status: '',
    date_from: '',
    date_to: '',
  },
  pagination: {
    limit: 10,
    offset: 0,
    total: 0,
  },
};

const invoiceSlice = createSlice({
  name: 'invoice',
  initialState,
  reducers: {
    fetchInvoicesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchInvoicesSuccess: (state, action) => {
      state.loading = false;
      state.invoices = action.payload.data;
      state.pagination = action.payload.pagination;
    },
    fetchInvoicesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchInvoiceStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchInvoiceSuccess: (state, action) => {
      state.loading = false;
      state.currentInvoice = action.payload;
    },
    fetchInvoiceFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.offset = 0;
    },
    setPagination: (state, action) => {
      state.pagination = { ...state.pagination, ...action.payload };
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  fetchInvoicesStart,
  fetchInvoicesSuccess,
  fetchInvoicesFailure,
  fetchInvoiceStart,
  fetchInvoiceSuccess,
  fetchInvoiceFailure,
  setFilters,
  setPagination,
  clearError,
} = invoiceSlice.actions;

export default invoiceSlice.reducer;
