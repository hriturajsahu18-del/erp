// src/slices/ticketSlice.js - Ticket Management Slice
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  tickets: [],
  currentTicket: null,
  loading: false,
  error: null,
  filters: {
    status: '',
    priority: '',
    customer_id: '',
    technician_id: '',
    date_from: '',
    date_to: '',
  },
  pagination: {
    limit: 10,
    offset: 0,
    total: 0,
  },
};

const ticketSlice = createSlice({
  name: 'ticket',
  initialState,
  reducers: {
    fetchTicketsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchTicketsSuccess: (state, action) => {
      state.loading = false;
      state.tickets = action.payload.data;
      state.pagination = action.payload.pagination;
    },
    fetchTicketsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchTicketStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchTicketSuccess: (state, action) => {
      state.loading = false;
      state.currentTicket = action.payload;
    },
    fetchTicketFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
      state.pagination.offset = 0; // Reset pagination when filter changes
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
  fetchTicketsStart,
  fetchTicketsSuccess,
  fetchTicketsFailure,
  fetchTicketStart,
  fetchTicketSuccess,
  fetchTicketFailure,
  setFilters,
  setPagination,
  clearError,
} = ticketSlice.actions;

export default ticketSlice.reducer;
