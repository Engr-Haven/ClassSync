/** Format ISO date string to "Mon, Jan 6 2026" */
export function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

/** Format "HH:MM" 24h to "9:00 AM" */
export function formatTime(time24) {
  if (!time24) return '';
  const [hh, mm] = time24.split(':').map(Number);
  const suffix = hh >= 12 ? 'PM' : 'AM';
  const h = hh % 12 || 12;
  return `${h}:${String(mm).padStart(2, '0')} ${suffix}`;
}

/** Get the user's local IANA timezone */
export function getLocalTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** Format reminder minutes into human-readable label */
export function formatReminder(minutes) {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 1440) {
    const hours = Math.round(minutes / 60);
    return `${hours} hour${hours > 1 ? 's' : ''}`;
  }
  const days = Math.round(minutes / 1440);
  return `${days} day${days > 1 ? 's' : ''}`;
}

/** Ordered days array */
export const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
export const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAYS_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Google Calendar color ID mapping */
export const CLASS_COLORS = [
  { label: 'Indigo', hex: '#6366f1', gcalId: '1' },
  { label: 'Cyan', hex: '#06b6d4', gcalId: '7' },
  { label: 'Green', hex: '#10b981', gcalId: '2' },
  { label: 'Yellow', hex: '#f59e0b', gcalId: '5' },
  { label: 'Rose', hex: '#f43f5e', gcalId: '11' },
  { label: 'Purple', hex: '#a855f7', gcalId: '3' },
  { label: 'Orange', hex: '#f97316', gcalId: '6' },
  { label: 'Teal', hex: '#14b8a6', gcalId: '9' },
];

export function hexToGcalId(hex) {
  return CLASS_COLORS.find(c => c.hex === hex)?.gcalId ?? '1';
}
