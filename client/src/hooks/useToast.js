// src/hooks/useToast.js - Toast Notification Hook
import { useDispatch } from 'react-redux';
import { showToast } from '../slices/uiSlice';

export const useToast = () => {
  const dispatch = useDispatch();

  return {
    success: (message) => {
      dispatch(showToast({ type: 'success', message }));
    },
    error: (message) => {
      dispatch(showToast({ type: 'error', message }));
    },
    info: (message) => {
      dispatch(showToast({ type: 'info', message }));
    },
    warning: (message) => {
      dispatch(showToast({ type: 'warning', message }));
    },
  };
};
