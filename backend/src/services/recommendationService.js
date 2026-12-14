export const scoreEventForUser = (event, user, now = new Date()) => {
  const userInterests =
    user?.interests && user.interests.length > 0
      ? user.interests
      : ['Web Development', 'Artificial Intelligence', 'Hackathons'];

  const userDept = user?.department || 'Computer Science';
  const fourteenDaysFromNow = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);

  let score = 0;
  const reasons = [];

  const hasInterestMatch = userInterests.some((interest) => {
    const lowerInterest = String(interest).toLowerCase();
    return (
      event.category?.toLowerCase().includes(lowerInterest) ||
      event.title?.toLowerCase().includes(lowerInterest) ||
      event.shortDescription?.toLowerCase().includes(lowerInterest)
    );
  });

  if (hasInterestMatch) {
    score += 40;
    reasons.push('Matches your interests');
  }

  const isRegOpen =
    new Date(event.registrationStartDate) <= now &&
    new Date(event.registrationDeadline) >= now;
  if (isRegOpen) {
    score += 20;
    reasons.push('Registration open now');
  }

  const confirmed = event.confirmedCount ?? event.currentRegistrations ?? 0;
  if (confirmed < (event.maxCapacity || 0)) {
    score += 15;
    reasons.push('Seats available');
  }

  const eventDate = new Date(event.eventDate);
  if (eventDate >= now && eventDate <= fourteenDaysFromNow) {
    score += 10;
    reasons.push('Happening soon');
  }

  const deptRestrictions = event.departmentRestrictions || ['All Departments'];
  const deptMatch =
    deptRestrictions.includes('All Departments') || deptRestrictions.includes(userDept);
  if (deptMatch) {
    score += 15;
    reasons.push('Department eligible');
  }

  return {
    ...event,
    recommendationScore: score,
    matchReasons: reasons,
  };
};

export const rankRecommendedEvents = (events, user, limit = 8, now = new Date()) => {
  const scored = (events || []).map((event) => scoreEventForUser(event, user, now));
  scored.sort((a, b) => {
    if (b.recommendationScore !== a.recommendationScore) {
      return b.recommendationScore - a.recommendationScore;
    }
    return new Date(a.eventDate) - new Date(b.eventDate);
  });
  return scored.slice(0, limit);
};

