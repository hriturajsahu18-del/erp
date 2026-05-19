// src/slices/deviceSlice.js - Device Management Slice
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  devices: [],
  currentDevice: null,
  loading: false,
  error: null,
  filters: {
    customer_id: '',
    status: '',
  },
  pagination: {
    limit: 10,
    offset: 0,
    total: 0,
  },
};

const deviceSlice = createSlice({
  name: 'device',
  initialState,
  reducers: {
    fetchDevicesStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDevicesSuccess: (state, action) => {
      state.loading = false;
      state.devices = action.payload.data;
      state.pagination = action.payload.pagination;
    },
    fetchDevicesFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchDeviceStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDeviceSuccess: (state, action) => {
      state.loading = false;
      state.currentDevice = action.payload;
    },
    fetchDeviceFailure: (state, action) => {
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
  fetchDevicesStart,
  fetchDevicesSuccess,
  fetchDevicesFailure,
  fetchDeviceStart,
  fetchDeviceSuccess,
  fetchDeviceFailure,
  setFilters,
  setPagination,
  clearError,
} = deviceSlice.actions;

export default deviceSlice.reducer;
