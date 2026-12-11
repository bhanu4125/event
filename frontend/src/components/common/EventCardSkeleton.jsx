import React from 'react';

const EventCardSkeleton = () => (
  <div className="clean-card overflow-hidden animate-pulse">
    <div className="h-48 w-full bg-slate-200" />
    <div className="p-5 space-y-3">
      <div className="h-4 w-3/4 bg-slate-200 rounded" />
      <div className="h-3 w-full bg-slate-100 rounded" />
      <div className="h-3 w-5/6 bg-slate-100 rounded" />
      <div className="pt-2 border-t border-slate-100 space-y-2">
        <div className="h-3 w-1/2 bg-slate-200 rounded" />
        <div className="h-3 w-2/3 bg-slate-200 rounded" />
      </div>
    </div>
    <div className="px-5 pb-5 flex items-center justify-between">
      <div className="h-5 w-20 bg-slate-200 rounded" />
      <div className="h-7 w-16 bg-slate-200 rounded-lg" />
    </div>
  </div>
);

export default EventCardSkeleton;

