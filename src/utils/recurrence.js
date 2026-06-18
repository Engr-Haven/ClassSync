/**
 * Build an RFC 5545 RRULE string for a weekly recurring event.
 * @param {string} dayOfWeek - e.g. "MONDAY"
 * @param {string} semesterEnd - ISO date string e.g. "2026-12-15"
 * @returns {string} e.g. "RRULE:FREQ=WEEKLY;BYDAY=MO;UNTIL=20261215T235959Z"
 */
export function buildRRule(dayOfWeek, semesterEnd) {
  const byDayMap = {
    MONDAY: 'MO', TUESDAY: 'TU', WEDNESDAY: 'WE',
    THURSDAY: 'TH', FRIDAY: 'FR', SATURDAY: 'SA', SUNDAY: 'SU',
  };
  const byday = byDayMap[dayOfWeek] || 'MO';
  const until = semesterEnd.replace(/-/g, '') + 'T235959Z';
  return `RRULE:FREQ=WEEKLY;BYDAY=${byday};UNTIL=${until}`;
}

/**
 * Given a semester start date and desired day-of-week, returns the ISO datetime
 * of the FIRST occurrence of that weekday on or after semesterStart.
 * @param {string} dayOfWeek - e.g. "MONDAY"
 * @param {string} semesterStart - ISO date e.g. "2026-09-01"
 * @param {string} time - "HH:MM" in 24h format
 * @returns {string} ISO datetime string e.g. "2026-09-07T09:00:00"
 */
export function getFirstOccurrence(dayOfWeek, semesterStart, time) {
  const dayIndexMap = {
    SUNDAY: 0, MONDAY: 1, TUESDAY: 2, WEDNESDAY: 3,
    THURSDAY: 4, FRIDAY: 5, SATURDAY: 6,
  };
  const targetDay = dayIndexMap[dayOfWeek] ?? 1;

  const [year, month, day] = semesterStart.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  const currentDay = date.getDay();
  const diff = (targetDay - currentDay + 7) % 7;
  date.setDate(date.getDate() + diff);

  const [hh, mm] = time.split(':');
  date.setHours(Number(hh), Number(mm), 0, 0);

  // Format as local ISO without 'Z' so Google uses the specified timeZone field
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}
