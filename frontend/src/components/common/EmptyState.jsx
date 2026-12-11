import React from 'react';
import { Calendar } from 'lucide-react';

const EmptyState = ({
  icon: Icon = Calendar,
  title = 'Nothing here yet',
  description = '',
  actionLabel = '',
  onAction,
}) => {
  return (
    <div className="clean-card py-16 px-6 text-center space-y-3">
      <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-base font-bold text-slate-900">{title}</h3>
      {description && (
        <p className="text-xs text-slate-500 max-w-md mx-auto">{description}</p>
      )}
      {actionLabel && onAction && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onAction}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-sm"
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};

export default EmptyState;

