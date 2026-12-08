import React from 'react';

const EventCardSkeleton = () => {
  return (
    <div
      aria-hidden="true"
      className="rounded-2xl bg-white border border-slate-200 overflow-hidden animate-pulse flex flex-col"
    >
      {/* Poster placeholder */}
      <div className="h-44 bg-slate-200" />

      {/* Body placeholder */}
      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <div className="h-5 w-20 rounded-full bg-slate-200" />
            <div className="h-5 w-16 rounded-full bg-slate-100" />
          </div>
          <div className="h-5 w-3/4 rounded bg-slate-200" />
          <div className="h-3.5 w-full rounded bg-slate-100" />
          <div className="h-3.5 w-5/6 rounded bg-slate-100" />
        </div>

        <div className="pt-3 border-t border-slate-100 space-y-2">
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-28 rounded bg-slate-200" />
            <div className="h-3.5 w-20 rounded bg-slate-100" />
          </div>
          <div className="h-9 w-full rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
};

export default EventCardSkeleton;
