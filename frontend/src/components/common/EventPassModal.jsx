import React, { useEffect } from 'react';
import { X, Ticket, Calendar, MapPin, ShieldCheck, Printer } from 'lucide-react';
import { formatEventDate } from '../../utils/dateUtils';

const EventPassModal = ({ isOpen, onClose, registration, user }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !registration) return null;

  const event = registration.event || {};
  const passCode = String(registration._id || '').slice(-8).toUpperCase() || 'EVENTRA';

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="p-5 bg-indigo-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5" />
            <span className="font-extrabold text-sm tracking-wide uppercase">Campus Entry Pass</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close pass modal"
            className="p-1 rounded-lg hover:bg-white/20 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
              <ShieldCheck className="w-3 h-3" />
              <span>Confirmed Seat</span>
            </span>
            <h3 className="text-lg font-black text-slate-900">{event.title || 'Campus Event'}</h3>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Attendee</span>
              <span className="font-bold text-slate-900">{user?.name || 'Student'}</span>
            </div>
            {registration.team?.name && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Team</span>
                <span className="font-bold text-indigo-700">{registration.team.name}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                <span>Date</span>
              </span>
              <span className="font-semibold">
                {event.eventDate ? formatEventDate(event.eventDate) : 'TBA'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>Venue</span>
              </span>
              <span className="font-semibold">{event.venue || 'Campus Venue'}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 text-center space-y-1">
            <span className="text-[10px] uppercase tracking-wider font-bold text-indigo-600 block">
              Verification Code
            </span>
            <span className="font-mono text-xl font-black tracking-widest text-slate-900">
              EVT-{passCode}
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Pass</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventPassModal;
