// src/components/Toast.jsx - Toast Notification Component
import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideToast } from '../slices/uiSlice';
import { AlertCircle, CheckCircle, Info } from 'lucide-react';

export const Toast = () => {
  const dispatch = useDispatch();
  const { visible, type, message } = useSelector((state) => state.ui.toast);

  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        dispatch(hideToast());
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, dispatch]);

  if (!visible) return null;

  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    info: 'bg-blue-500',
    warning: 'bg-yellow-500',
  }[type];

  const Icon = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
    warning: AlertCircle,
  }[type];

  return (
    <div className={`toast ${bgColor} text-white flex items-center gap-2`}>
      <Icon size={20} />
      <span>{message}</span>
    </div>
  );
};
