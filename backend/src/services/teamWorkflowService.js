export const validateTeamSizeForEvent = (memberCount, event) => {
  const minSize = event?.minTeamSize || 1;
  const maxSize = event?.maxTeamSize || 1;

  if (memberCount < minSize) {
    return {
      valid: false,
      message: `Team has ${memberCount} member(s). A minimum of ${minSize} members is required to register.`,
    };
  }

  if (memberCount > maxSize) {
    return {
      valid: false,
      message: `Team exceeds maximum allowed team size of ${maxSize} members.`,
    };
  }

  return { valid: true, message: '' };
};

export const buildTeamMemberSnapshot = (members = []) =>
  members.map((m) => ({
    user: m.user?._id || m.user,
    name: m.user?.name || m.name || '',
    email: m.user?.email || m.email || '',
    role: m.role || 'Member',
  }));

export const canModifyTeamMembership = (team) => {
  if (!team) {
    return { allowed: false, reason: 'Team not found' };
  }
  if (team.status === 'registered') {
    return { allowed: false, reason: 'Cannot modify members after team registration' };
  }
  return { allowed: true, reason: '' };
};

export const isTeamLeader = (team, userId) =>
  Boolean(team?.leader && userId && team.leader.toString() === userId.toString());
