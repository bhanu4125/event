import React from 'react';
import { BarChart3, Users, Clock, XCircle, CheckCircle2 } from 'lucide-react';

const AdminAnalyticsPanel = ({ analytics }) => {
  if (!analytics) return null;

  const categories = analytics.categoryBreakdown || [];
  const maxCategoryCount = Math.max(1, ...categories.map((c) => c.count || 0));

  return (
    <section className="clean-card p-5 space-y-4 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Platform Capacity & Demand Analytics</h2>
            <p className="text-[11px] text-slate-500">
              Live seat utilization across {analytics.publishedEvents} published events
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold border border-indigo-200">
          {analytics.utilizationRate}% Seat Utilization
        </span>
      </div>

      {/* Utilization Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>Confirmed Seat Fill</span>
          <span className="font-semibold text-slate-900">
            {analytics.totalConfirmed} / {analytics.totalCapacity} seats
          </span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-indigo-600 transition-all duration-500"
            style={{ width: `${Math.min(100, analytics.utilizationRate || 0)}%` }}
          />
        </div>
      </div>

      {/* Registration Status Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <div>
            <span className="text-emerald-800 block">Confirmed</span>
            <strong className="text-base text-emerald-900">{analytics.confirmedRegistrations}</strong>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          <div>
            <span className="text-amber-800 block">Waitlisted</span>
            <strong className="text-base text-amber-900">{analytics.waitlistedRegistrations}</strong>
          </div>
        </div>
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-2.5">
          <XCircle className="w-4 h-4 text-slate-500 shrink-0" />
          <div>
            <span className="text-slate-600 block">Cancelled</span>
            <strong className="text-base text-slate-800">{analytics.cancelledRegistrations}</strong>
          </div>
        </div>
      </div>

      {/* Category Distribution */}
      {categories.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
            <Users className="w-3.5 h-3.5 text-indigo-600" />
            <span>Events by Category</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {categories.map((cat) => (
              <div key={cat.category} className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-600">
                  <span className="font-medium">{cat.category}</span>
                  <span className="font-bold text-slate-800">{cat.count}</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${Math.round(((cat.count || 0) / maxCategoryCount) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminAnalyticsPanel;
