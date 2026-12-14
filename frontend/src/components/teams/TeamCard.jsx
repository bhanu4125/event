import React from 'react';
import { Users, Calendar, Sparkles, Send } from 'lucide-react';
import { formatEventDate } from '../../utils/dateUtils';

const TeamCard = ({ team, currentUserId, onRequestJoin }) => {
  const maxSlots = team.maxSlots || team.event?.maxTeamSize || 4;
  const memberCount = team.memberCount || team.members?.length || 1;
  const openSlots = Math.max(0, maxSlots - memberCount);
  const isMember = team.members?.some(
    (m) => (m.user?._id || m.user) === currentUserId
  );

  return (
    <article className="clean-card p-5 flex flex-col justify-between space-y-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">{team.name}</h3>
            {team.event?.title && (
              <p className="text-xs font-semibold text-indigo-600 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>{team.event.title}</span>
              </p>
            )}
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold shrink-0">
            {openSlots} {openSlots === 1 ? 'slot' : 'slots'} open
          </span>
        </div>

        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
          {team.description || 'Collaborating to build an innovative campus project.'}
        </p>

        {team.requiredSkills?.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {team.requiredSkills.slice(0, 5).map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {team.openRoles?.length > 0 && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">Seeking: {team.openRoles.join(', ')}</span>
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Users className="w-3.5 h-3.5 text-indigo-600" />
          <span>
            {memberCount} / {maxSlots} members
          </span>
          {team.event?.eventDate && (
            <span className="text-slate-400">• {formatEventDate(team.event.eventDate)}</span>
          )}
        </div>

        {!isMember && openSlots > 0 && onRequestJoin && (
          <button
            type="button"
            onClick={() => onRequestJoin(team)}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-1 transition"
          >
            <Send className="w-3 h-3" />
            <span>Request Join</span>
          </button>
        )}
      </div>
    </article>
  );
};

export default TeamCard;
