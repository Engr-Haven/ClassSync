import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTimetable } from '../context/TimetableContext';
import { createEvent, deleteEvent } from '../services/googleCalendar';
import { buildRRule, getFirstOccurrence } from '../utils/recurrence';
import { getLocalTimezone, hexToGcalId } from '../utils/dateHelpers';

/**
 * @returns {{
 *   syncAll: () => Promise<void>,
 *   unsyncAll: () => Promise<void>,
 *   syncStatus: 'idle'|'syncing'|'success'|'error',
 *   syncProgress: number,      // 0–100
 *   syncError: string|null,
 *   syncedCount: number,
 * }}
 */
export function useCalendarSync() {
  const { accessToken } = useAuth();
  const { classes, semesterStart, semesterEnd, reminders, updateEventId, clearEventIds } = useTimetable();

  const [syncStatus,   setSyncStatus]   = useState('idle');
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncError,    setSyncError]    = useState(null);
  const [syncedCount,  setSyncedCount]  = useState(0);

  const syncAll = useCallback(async () => {
    if (!accessToken) throw new Error('Not authenticated');
    if (!semesterStart || !semesterEnd) throw new Error('Semester dates not set');
    if (classes.length === 0) throw new Error('No classes to sync');

    setSyncStatus('syncing');
    setSyncProgress(0);
    setSyncError(null);
    setSyncedCount(0);

    const tz = getLocalTimezone();
    let done = 0;

    try {
      for (const cls of classes) {
        // Delete old event if re-syncing
        if (cls.calendarEventId) {
          try { await deleteEvent(accessToken, cls.calendarEventId); } catch { /* ignore */ }
        }

        const startDT = getFirstOccurrence(cls.dayOfWeek, semesterStart, cls.startTime);
        const endDT   = getFirstOccurrence(cls.dayOfWeek, semesterStart, cls.endTime);
        const rrule   = buildRRule(cls.dayOfWeek, semesterEnd);

        const eventBody = {
          summary:    `${cls.code ? cls.code + ' — ' : ''}${cls.name}`,
          location:   cls.location  || undefined,
          description: cls.lecturer ? `Lecturer: ${cls.lecturer}` : undefined,
          colorId:    hexToGcalId(cls.color),
          start: { dateTime: startDT, timeZone: tz },
          end:   { dateTime: endDT,   timeZone: tz },
          recurrence: [rrule],
          reminders: {
            useDefault: false,
            overrides: reminders.map(m => ({ method: 'popup', minutes: m })),
          },
        };

        const created = await createEvent(accessToken, eventBody);
        updateEventId(cls.id, created.id);

        done += 1;
        setSyncedCount(done);
        setSyncProgress(Math.round((done / classes.length) * 100));
      }

      setSyncStatus('success');
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err.message || 'Sync failed');
    }
  }, [accessToken, classes, semesterStart, semesterEnd, reminders, updateEventId]);

  const unsyncAll = useCallback(async () => {
    if (!accessToken) return;
    setSyncStatus('syncing');
    setSyncProgress(0);

    const synced = classes.filter(c => c.calendarEventId);
    let done = 0;

    try {
      for (const cls of synced) {
        await deleteEvent(accessToken, cls.calendarEventId);
        done += 1;
        setSyncProgress(Math.round((done / synced.length) * 100));
      }
      clearEventIds();
      setSyncStatus('idle');
      setSyncedCount(0);
    } catch (err) {
      setSyncStatus('error');
      setSyncError(err.message || 'Unsync failed');
    }
  }, [accessToken, classes, clearEventIds]);

  const isSynced = classes.length > 0 && classes.every(c => c.calendarEventId);

  return { syncAll, unsyncAll, syncStatus, syncProgress, syncError, syncedCount, isSynced };
}
