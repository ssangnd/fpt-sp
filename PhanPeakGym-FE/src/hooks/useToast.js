import { useToastContext } from '../contexts/ToastContext';

/**
 * Hook to use toast notifications
 * @returns {Object} { toasts, addToast, removeToast, clearToasts, success, error, warning, info }
 */
export const useToast = () => {
  const { toasts, addToast, removeToast, clearToasts } = useToastContext();

  const success = (message, options = {}) => {
    return addToast({ type: 'success', message, ...options });
  };

  const error = (message, options = {}) => {
    return addToast({ type: 'error', message, duration: 5000, ...options });
  };

  const warning = (message, options = {}) => {
    return addToast({ type: 'warning', message, ...options });
  };

  const info = (message, options = {}) => {
    return addToast({ type: 'info', message, ...options });
  };

  return {
    toasts,
    addToast,
    removeToast,
    clearToasts,
    success,
    error,
    warning,
    info,
  };
};

