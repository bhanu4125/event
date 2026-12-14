import React from 'react';
import { Calendar, CheckCircle2, Clock, Users } from 'lucide-react';

const OrganizerStatsGrid = ({ events = [] }) => {
  const totalEvents = events.length;
  const publishedCount = events.filter((e) => e.status === 'published').length;
  const pendingCount = events.filter((e) => e.status === 'pending_approval').length;
  const totalConfirmed = events.reduce((acc, e) => acc + (Number(e.confirmedCount) || 0), 0);
  const totalCapacity = events.reduce((acc, e) => acc + (Number(e.maxCapacity) || 0), 0);
  const utilization = totalCapacity > 0 ? Math.round((totalConfirmed / totalCapacity) * 100) : 0;

  const stats = [
    {
      label: 'Total Events',
      value: totalEvents,
      sublabel: `${publishedCount} published`,
      icon: Calendar,
      accent: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      label: 'Pending Review',
      value: pendingCount,
      sublabel: 'Awaiting admin action',
      icon: Clock,
      accent: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      label: 'Confirmed Seats',
      value: totalConfirmed,
      sublabel: totalCapacity > 0 ? `Out of ${totalCapacity} total capacity` : 'Open capacity',
      icon: Users,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Seat Utilization',
      value: `${utilization}%`,
      sublabel: 'Across capped events',
      icon: CheckCircle2,
      accent: 'text-violet-600 bg-violet-50 border-violet-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="bg-white rounded-xl border border-slate-200 p-4 flex items-start justify-between shadow-2xs"
          >
            <div>
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{item.label}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{item.value}</p>
              <p className="text-xs text-slate-500 mt-1">{item.sublabel}</p>
            </div>
            <div className={`p-2.5 rounded-lg border ${item.accent}`}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OrganizerStatsGrid;
