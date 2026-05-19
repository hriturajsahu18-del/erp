// src/slices/customerSlice.js - Customer Management Slice
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  customers: [],
  currentCustomer: null,
  loading: false,
  error: null,
  search: '',
  pagination: {
    limit: 10,
    offset: 0,
    total: 0,
  },
};

const customerSlice = createSlice({
  name: 'customer',
  initialState,
  reducers: {
    fetchCustomersStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCustomersSuccess: (state, action) => {
      state.loading = false;
      state.customers = action.payload.data;
      state.pagination = action.payload.pagination;
    },
    fetchCustomersFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchCustomerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCustomerSuccess: (state, action) => {
      state.loading = false;
      state.currentCustomer = action.payload;
    },
    fetchCustomerFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    setSearch: (state, action) => {
      state.search = action.payload;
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
  fetchCustomersStart,
  fetchCustomersSuccess,
  fetchCustomersFailure,
  fetchCustomerStart,
  fetchCustomerSuccess,
  fetchCustomerFailure,
  setSearch,
  setPagination,
  clearError,
} = customerSlice.actions;

export default customerSlice.reducer;
