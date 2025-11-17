import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, AlertCircle, Info } from 'lucide-react';

/**
 * Toast Notification Component
 *
 * @param {Object} props
 * @param {boolean} props.show - Whether to show the toast
 * @param {string} props.message - Message to display
 * @param {string} props.type - Type: 'success' | 'error' | 'warning' | 'info'
 * @param {number} props.duration - Auto-hide duration in ms (default: 3000)
 * @param {function} props.onClose - Callback when toast closes
 */
export function Toast({
  show = false,
  message = '',
  type = 'success',
  duration = 3000,
  onClose
}) {
  useEffect(() => {
    if (show && duration > 0) {
      const timer = setTimeout(() => {
        onClose?.();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [show, duration, onClose]);

  const config = {
    success: {
      icon: Check,
      bg: '#10B981',
      text: '#FFFFFF'
    },
    error: {
      icon: X,
      bg: '#EF4444',
      text: '#FFFFFF'
    },
    warning: {
      icon: AlertCircle,
      bg: '#F59E0B',
      text: '#FFFFFF'
    },
    info: {
      icon: Info,
      bg: '#3B82F6',
      text: '#FFFFFF'
    }
  };

  const { icon: Icon, bg, text } = config[type] || config.success;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="fixed top-4 right-4 z-50 max-w-sm"
        >
          <div
            className="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg"
            style={{
              backgroundColor: bg,
              color: text
            }}
          >
            <Icon size={20} />
            <p className="font-medium">{message}</p>
            <button
              onClick={onClose}
              className="ml-2 hover:opacity-70 transition-opacity"
              aria-label="Close notification"
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Toast Provider Hook
 * Use this in components to show toasts
 *
 * @example
 * import { useState } from 'react';
 * import { useToast } from './Toast';
 *
 * const [toastState, toast] = useToast();
 * toast.success('Link copied!');
 * toast.error('Failed to copy link');
 * // Render: <toast.ToastComponent />
 */
export function useToast() {
  const [toastState, setToastState] = useState({
    show: false,
    message: '',
    type: 'success',
    duration: 3000
  });

  const showToast = (message, type = 'success', duration = 3000) => {
    setToastState({ show: true, message, type, duration });
  };

  const hideToast = () => {
    setToastState(prev => ({ ...prev, show: false }));
  };

  const toastMethods = {
    success: (message, duration) => showToast(message, 'success', duration),
    error: (message, duration) => showToast(message, 'error', duration),
    warning: (message, duration) => showToast(message, 'warning', duration),
    info: (message, duration) => showToast(message, 'info', duration),
    ToastComponent: () => (
      <Toast
        show={toastState.show}
        message={toastState.message}
        type={toastState.type}
        duration={toastState.duration}
        onClose={hideToast}
      />
    )
  };

  return [toastState, toastMethods];
}
