import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const variantStyles = {
  success: 'bg-emerald-600 text-white',
  error: 'bg-rose-600 text-white',
  info: 'bg-indigo-600 text-white',
};

const Toast = ({ message, type = 'info', onClose }) => {
  if (!message) return null;

  const Icon =
    type === 'success' ? CheckCircle : type === 'error' ? AlertCircle : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs font-semibold animate-in slide-in-from-bottom duration-200 ${
        variantStyles[type] || variantStyles.info
      }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss notification"
          className="ml-1 p-0.5 rounded hover:bg-white/20 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};

export default Toast;

