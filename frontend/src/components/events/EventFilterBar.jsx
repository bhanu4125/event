import React from 'react';
import { Filter, RotateCcw } from 'lucide-react';

const EventFilterBar = ({
  categories = [],
  selectedCategory,
  onCategoryChange,
  selectedEventType,
  onEventTypeChange,
  isPaidFilter,
  onPaidFilterChange,
  sortBy,
  onSortChange,
  activeFiltersCount = 0,
  onResetFilters,
}) => {
  return (
    <div className="space-y-3">
      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onCategoryChange(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Secondary Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
            <Filter className="w-3.5 h-3.5" />
            <span>Filters:</span>
          </span>

          <select
            aria-label="Filter by event type"
            value={selectedEventType}
            onChange={(e) => onEventTypeChange(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Formats</option>
            <option value="Individual">Individual</option>
            <option value="Team">Team</option>
          </select>

          <select
            aria-label="Filter by fee"
            value={isPaidFilter}
            onChange={(e) => onPaidFilterChange(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Fees</option>
            <option value="false">Free Only</option>
            <option value="true">Paid Only</option>
          </select>

          {activeFiltersCount > 0 && onResetFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset ({activeFiltersCount})</span>
            </button>
          )}
        </div>

        <select
          aria-label="Sort events"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="date_asc">Date: Soonest First</option>
          <option value="date_desc">Date: Latest First</option>
          <option value="deadline_asc">Registration Deadline</option>
          <option value="popularity">Most Popular</option>
          <option value="capacity">Largest Capacity</option>
        </select>
      </div>
    </div>
  );
};

export default EventFilterBar;
