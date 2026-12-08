import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient, { cancelRegistration } from '../api/apiClient';
import { Calendar, MapPin, Clock, Ticket, AlertCircle, CheckCircle2, Loader2, Compass } from 'lucide-react';

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'waitlisted', label: 'Waitlisted' },
  { id: 'cancelled', label: 'Cancelled' },
];

const STATUS_STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  waitlisted: 'bg-amber-50 text-amber-800 border-amber-200',
  cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
};

const MyRegistrationsPage = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await apiClient.get('/events/my-registrations');
      setRegistrations(res.data.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load your registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancel = async (eventId, regId) => {
    try {
      setCancellingId(regId);
      await cancelRegistration(eventId);
      await fetchRegistrations();
    } catch (err) {
      setError(err.message || 'Unable to update registration.');
    } finally {
      setCancellingId(null);
    }
  };

  const filtered = registrations.filter((reg) =>
    activeTab === 'all' ? true : reg.status === activeTab
  );

  return (
    <div className="min-h-screen pb-20 bg-[#F8FAFC]">
      <section className="bg-white border-b border-slate-200 py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              <Ticket className="w-7 h-7 text-indigo-600" />
              <span>My Registrations</span>
            </h1>
            <p className="text-sm text-slate-500">
              Track your confirmed seats, live waitlist positions, and past cancellations.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-4">
        {error && (
          <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-16 flex items-center justify-center text-slate-500 text-sm gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
            <span>Loading your registrations...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center rounded-2xl bg-white border border-slate-200 p-8 space-y-3">
            <Ticket className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-lg font-bold text-slate-800">No registrations found</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              You have no {activeTab === 'all' ? '' : activeTab} event registrations yet.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Discover Events</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((reg) => (
              <div
                key={reg._id}
                className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4 shadow-2xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
                      {reg.event?.category || 'Event'}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                        STATUS_STYLES[reg.status] || STATUS_STYLES.confirmed
                      }`}
                    >
                      {reg.status === 'waitlisted' && reg.waitlistPosition
                        ? `Waitlisted #${reg.waitlistPosition}`
                        : reg.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">
                    {reg.event?.title || 'Untitled Event'}
                  </h3>

                  {reg.team?.name && (
                    <p className="text-xs text-slate-600">
                      Team: <span className="font-semibold">{reg.team.name}</span>
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 text-xs text-slate-500 pt-1">
                    {reg.event?.eventDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(reg.event.eventDate).toLocaleDateString()}
                      </span>
                    )}
                    {reg.event?.startTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {reg.event.startTime}
                      </span>
                    )}
                    {reg.event?.venue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {reg.event.venue}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
                  <span className="text-slate-400">
                    Registered {new Date(reg.registeredAt || reg.createdAt).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-2">
                    {reg.event?._id && (
                      <Link
                        to={`/?eventId=${reg.event._id}`}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50"
                      >
                        View Event
                      </Link>
                    )}
                    {reg.status !== 'cancelled' && reg.event?._id && (
                      <button
                        type="button"
                        disabled={cancellingId === reg._id}
                        onClick={() => handleCancel(reg.event._id, reg._id)}
                        className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-semibold hover:bg-rose-100 disabled:opacity-50"
                      >
                        {cancellingId === reg._id
                          ? 'Updating...'
                          : reg.status === 'waitlisted'
                          ? 'Leave Waitlist'
                          : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyRegistrationsPage;
