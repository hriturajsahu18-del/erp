// src/store.js - Redux Store Configuration
import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import ticketReducer from './slices/ticketSlice';
import customerReducer from './slices/customerSlice';
import deviceReducer from './slices/deviceSlice';
import invoiceReducer from './slices/invoiceSlice';
import uiReducer from './slices/uiSlice';

export default configureStore({
  reducer: {
    auth: authReducer,
    ticket: ticketReducer,
    customer: customerReducer,
    device: deviceReducer,
    invoice: invoiceReducer,
    ui: uiReducer,
  },
});
