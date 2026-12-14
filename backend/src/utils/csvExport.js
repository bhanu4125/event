const FORMULA_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

export const escapeCsvCell = (value = '') => {
  let str = String(value ?? '');
  if (str.length > 0 && FORMULA_PREFIXES.includes(str[0])) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

export const buildAttendeesCsv = (attendees = []) => {
  const header = ['Name', 'Email', 'Department', 'Type', 'Registered At', 'Promoted At']
    .map(escapeCsvCell)
    .join(',');

  const rows = [header];
  for (const reg of attendees) {
    const person = reg.participant || reg.leader || {};
    const displayName =
      reg.registrationType === 'team' && reg.team?.name
        ? `${reg.team.name} (${person.name || ''})`
        : person.name || '';

    rows.push(
      [
        displayName,
        person.email || '',
        person.department || '',
        reg.registrationType || 'individual',
        reg.registeredAt ? new Date(reg.registeredAt).toISOString() : '',
        reg.promotedAt ? new Date(reg.promotedAt).toISOString() : '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return rows.join('\n');
};

export const buildEventsSummaryCsv = (events = []) => {
  const header = ['Title', 'Category', 'Status', 'Confirmed', 'Capacity', 'Waitlist Enabled']
    .map(escapeCsvCell)
    .join(',');

  const rows = [header];
  for (const evt of events) {
    rows.push(
      [
        evt.title || '',
        evt.category || '',
        evt.status || '',
        evt.confirmedCount ?? evt.currentRegistrations ?? 0,
        evt.maxCapacity ?? 0,
        evt.waitlistEnabled !== false ? 'Yes' : 'No',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return rows.join('\n');
};
