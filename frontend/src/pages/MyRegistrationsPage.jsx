import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Calendar, MapPin, RefreshCw, Compass } from 'lucide-react';
import { getMyRegistrations, cancelRegistration } from '../api/apiClient';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import Toast from '../components/common/Toast';
import EventPassModal from '../components/common/EventPassModal';
import { formatEventDate } from '../utils/dateUtils';

const MyRegistrationsPage = () => {
  const { user } = useAuth();
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPass, setSelectedPass] = useState(null);
  const [toast, setToast] = useState({ message: '', type: 'info' });

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await getMyRegistrations();
      setRegistrations(res.data.data || []);
    } catch (err) {
      setToast({ message: err.message || 'Failed to load registrations', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancel = async (eventId, status) => {
    const promptText =
      status === 'waitlisted'
        ? 'Leave the waitlist for this event?'
        : 'Cancel your confirmed registration and release your seat?';
    if (!window.confirm(promptText)) return;

    try {
      await cancelRegistration(eventId);
      setToast({
        message: status === 'waitlisted' ? 'Removed from waitlist.' : 'Registration cancelled.',
        type: 'success',
      });
      fetchRegistrations();
    } catch (err) {
      setToast({ message: err.message || 'Failed to update registration', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-[#F8FAFC]">
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'info' })}
      />

      <section className="bg-white border-b border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <Ticket className="w-7 h-7 text-indigo-600" />
              <span>My Registrations</span>
            </h1>
            <p className="text-sm text-slate-500">
              Track your confirmed seats, waitlist entries, and past registrations.
            </p>
          </div>
          <button
            type="button"
            onClick={fetchRegistrations}
            className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 transition self-start sm:self-auto"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : registrations.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="No registrations yet"
            description="Explore upcoming campus events to reserve your seat or join a waitlist."
            actionLabel="Browse Events"
            onAction={() => {
              window.location.href = '/';
            }}
          />
        ) : (
          registrations.map((reg) => (
            <div
              key={reg._id}
              className="clean-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={reg.status} size="sm" />
                  {reg.event?.category && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-semibold">
                      {reg.event.category}
                    </span>
                  )}
                </div>
                <Link
                  to={reg.event?._id ? `/?eventId=${reg.event._id}` : '/'}
                  className="text-base font-bold text-slate-900 hover:text-indigo-600 transition block"
                >
                  {reg.event?.title || 'Event'}
                </Link>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  {reg.event?.eventDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600" />
                      {formatEventDate(reg.event.eventDate)}
                    </span>
                  )}
                  {reg.event?.venue && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      {reg.event.venue}
                    </span>
                  )}
                </div>
              </div>

              {['confirmed', 'waitlisted'].includes(reg.status) && reg.event?._id && (
                <div className="flex items-center gap-2 shrink-0">
                  {reg.status === 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => setSelectedPass(reg)}
                      className="px-3.5 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition"
                    >
                      View Pass
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCancel(reg.event._id, reg.status)}
                    className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition"
                  >
                    {reg.status === 'waitlisted' ? 'Leave Waitlist' : 'Cancel Registration'}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </main>

      <EventPassModal
        isOpen={!!selectedPass}
        onClose={() => setSelectedPass(null)}
        registration={selectedPass}
        user={user}
      />
    </div>
  );
};

export default MyRegistrationsPage;

