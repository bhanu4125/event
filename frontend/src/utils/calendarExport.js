const formatUtcStamp = (date) =>
  new Date(date).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

export const downloadEventIcs = (event) => {
  if (!event) return;
  const start = new Date(event.eventDate);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EVENTRA//Campus Events//EN',
    'BEGIN:VEVENT',
    `UID:${event._id || Date.now()}@eventra.edu`,
    `DTSTAMP:${formatUtcStamp(new Date())}`,
    `DTSTART:${formatUtcStamp(start)}`,
    `DTEND:${formatUtcStamp(end)}`,
    `SUMMARY:${event.title || 'Campus Event'}`,
    `DESCRIPTION:${(event.shortDescription || '').replace(/\n/g, '\\n')}`,
    `LOCATION:${event.venue || 'Campus'}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(event.title || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const buildGoogleCalendarUrl = (event) => {
  if (!event) return '#';
  const start = new Date(event.eventDate);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title || 'Campus Event',
    dates: `${formatUtcStamp(start)}/${formatUtcStamp(end)}`,
    details: event.shortDescription || '',
    location: event.venue || '',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

