// src/slices/uiSlice.js - UI State Slice
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  toast: {
    visible: false,
    type: 'info', // success, error, info, warning
    message: '',
  },
  modal: {
    visible: false,
    title: '',
    content: null,
  },
  sidebar: {
    expanded: true,
  },
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: (state, action) => {
      state.toast = {
        visible: true,
        type: action.payload.type || 'info',
        message: action.payload.message,
      };
    },
    hideToast: (state) => {
      state.toast.visible = false;
    },
    showModal: (state, action) => {
      state.modal = {
        visible: true,
        title: action.payload.title,
        content: action.payload.content,
      };
    },
    hideModal: (state) => {
      state.modal.visible = false;
    },
    toggleSidebar: (state) => {
      state.sidebar.expanded = !state.sidebar.expanded;
    },
  },
});

export const { showToast, hideToast, showModal, hideModal, toggleSidebar } = uiSlice.actions;

export default uiSlice.reducer;
