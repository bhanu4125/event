import React from 'react';
import { X, Clock, CheckCircle, AlertCircle, XCircle, Send, FileEdit } from 'lucide-react';
import { formatEventDate, formatEventTime } from '../../utils/dateFormatters';

const ACTION_CONFIG = {
  created: { label: 'Event Created', icon: FileEdit, color: 'text-slate-600 bg-slate-100' },
  submitted: { label: 'Submitted for Approval', icon: Send, color: 'text-amber-700 bg-amber-50' },
  approved: { label: 'Approved by Admin', icon: CheckCircle, color: 'text-emerald-700 bg-emerald-50' },
  rejected: { label: 'Rejected', icon: XCircle, color: 'text-rose-700 bg-rose-50' },
  changes_requested: { label: 'Changes Requested', icon: AlertCircle, color: 'text-orange-700 bg-orange-50' },
  published: { label: 'Published Live', icon: CheckCircle, color: 'text-indigo-700 bg-indigo-50' },
  cancelled: { label: 'Event Cancelled', icon: XCircle, color: 'text-red-700 bg-red-50' },
};

const EventTimelineDrawer = ({ isOpen, onClose, eventTitle, logs = [], loading = false }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Event Audit Timeline"
    >
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Approval & Audit Timeline</h2>
            {eventTitle && <p className="text-xs text-slate-500 mt-0.5 truncate max-w-xs">{eventTitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timeline"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              <Clock className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              No audit history recorded for this event yet.
            </div>
          ) : (
            <ol className="relative border-l border-slate-200 ml-3 space-y-6">
              {logs.map((log, index) => {
                const config = ACTION_CONFIG[log.action] || {
                  label: log.action || 'Status Updated',
                  icon: Clock,
                  color: 'text-slate-600 bg-slate-100',
                };
                const Icon = config.icon;

                return (
                  <li key={log._id || index} className="ml-6">
                    <span
                      className={`absolute -left-3.5 flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white ${config.color}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{config.label}</span>
                        <span className="text-[11px] text-slate-500">
                          {formatEventDate(log.createdAt)} {formatEventTime(log.createdAt)}
                        </span>
                      </div>
                      {log.actor?.name && (
                        <p className="text-xs text-slate-600 mt-1">
                          By <span className="font-medium">{log.actor.name}</span>
                          {log.actor.role ? ` (${log.actor.role})` : ''}
                        </p>
                      )}
                      {log.remarks && (
                        <p className="text-xs text-slate-700 mt-2 bg-white border border-slate-200 rounded-lg p-2">
                          {log.remarks}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventTimelineDrawer;
