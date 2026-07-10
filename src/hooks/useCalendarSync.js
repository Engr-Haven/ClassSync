import { useState, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTimetable } from '../context/TimetableContext';
import { createEvent, deleteEvent } from '../services/googleCalendar';
import { buildRRule, getFirstOccurrence } from '../utils/recurrence';
import { getLocalTimezone, hexToGcalId } from '../utils/dateHelpers';

/**
 * @returns {{
 *   syncAll: () => Promise<{ success: boolean; error?: string }>,
 *   unsyncAll: () => Promise<void>,
 *   syncStatus: 'idle'|'syncing'|'success'|'error',
 *   syncProgress: number,      // 0–100
 *   syncError: string|null,
 *   syncedCount: number,
 *   isSynced: boolean,
 * }}
 */
export function useCalendarSync() {
  const { accessToken, refreshAccessToken } = useAuth();
  const { classes, semesterStart, semesterEnd, reminders, updateEventId } = useTimetable();

  const [syncStatus, setSyncStatus] = useState('idle');
  const [syncProgress, setSyncProgress] = useState(0);
  const [syncError, setSyncError] = useState(null);
  const [syncedCount, setSyncedCount] = useState(0);

  const syncAll = useCallback(async () => {
    if (!accessToken) throw new Error('Not authenticated');
    if (!semesterStart || !semesterEnd) throw new Error('Semester dates not set');
    if (classes.length === 0) throw new Error('No classes to sync');

    setSyncStatus('syncing');
    setSyncProgress(0);
    setSyncError(null);
    setSyncedCount(0);

    // Silently refresh token before sync to avoid 401 mid-way.
    // Capture the returned token so we use the *fresh* value immediately,
    // not the stale state snapshot captured at hook call time.
    let tokenToUse = accessToken;
    try {
      const newToken = await refreshAccessToken();
      if (newToken) tokenToUse = newToken;
    } catch { /* ignore — fall back to current token */ }

    const tz = getLocalTimezone();
    let done = 0;
    const errors = [];

    for (const cls of classes) {
      try {
        let startDT = getFirstOccurrence(cls.dayOfWeek, semesterStart, cls.startTime);
        let endDT = getFirstOccurrence(cls.dayOfWeek, semesterStart, cls.endTime);
        // If the class spans midnight, advance endDT by one day so end > start
        if (endDT <= startDT) {
          const endDate = new Date(endDT);
          endDate.setDate(endDate.getDate() + 1);
          const pad = n => String(n).padStart(2, '0');
          endDT = `${endDate.getFullYear()}-${pad(endDate.getMonth() + 1)}-${pad(endDate.getDate())}T${pad(endDate.getHours())}:${pad(endDate.getMinutes())}:00`;
        }

        const rrule = buildRRule(cls.dayOfWeek, semesterEnd);

        const eventBody = {
          summary: `${cls.code ? cls.code + ' — ' : ''}${cls.name}`,
          location: cls.location || undefined,
          description: cls.lecturer ? `Lecturer: ${cls.lecturer}` : undefined,
          colorId: hexToGcalId(cls.color),
          start: { dateTime: startDT, timeZone: tz },
          end: { dateTime: endDT, timeZone: tz },
          recurrence: [rrule],
          reminders: {
            useDefault: false,
            overrides: (reminders || []).map(m => ({ method: 'popup', minutes: m })),
          },
        };

        // Create the new event first so we never lose an existing event
        // on a partial failure.
        const created = await createEvent(tokenToUse, eventBody);

        // Only delete the old event after the new one is confirmed created.
        if (cls.calendarEventId) {
          try { await deleteEvent(tokenToUse, cls.calendarEventId); } catch { /* ignore */ }
        }

        if (created?.id) {
          updateEventId(cls.id, created.id);
        }

        done += 1;
        setSyncedCount(done);
        setSyncProgress(Math.round((done / classes.length) * 100));
      } catch (err) {
        // Collect the error but continue syncing remaining classes
        errors.push({ name: cls.name || cls.code, message: err?.message || 'Unknown error' });
      }
    }

    if (errors.length > 0) {
      // Deduplicate error messages so the user sees each unique failure reason once
      const uniqueMessages = [...new Set(errors.map(e => e.message))];
      const summary = done === 0
        ? `Sync failed — ${uniqueMessages.join('; ')}`
        : `Synced ${done} of ${classes.length} classes. ${errors.length} failed: ${errors.map(e => e.name).join(', ')}.`;
      setSyncStatus('error');
      setSyncError(summary);
      return { success: false, error: summary };
    }
    setSyncStatus('success');
    return { success: true };
  }, [accessToken, refreshAccessToken, classes, semesterStart, semesterEnd, reminders, updateEventId]);

  const unsyncAll = useCallback(async () => {
    if (!accessToken) return;
    setSyncStatus('syncing');
    setSyncProgress(0);
    setSyncedCount(0);
    setSyncError(null);

    let tokenToUse = accessToken;
    try {
      const newToken = await refreshAccessToken();
      if (newToken) tokenToUse = newToken;
    } catch { /* ignore — fall back to current token */ }

    const synced = classes.filter(c => c.calendarEventId);
    let done = 0;
    const deletedIds = [];
    const errors = [];

    for (const cls of synced) {
      try {
        await deleteEvent(tokenToUse, cls.calendarEventId);
        deletedIds.push(cls.id);
      } catch (e) {
        errors.push(e);
      }
      done += 1;
      setSyncProgress(Math.round((done / synced.length) * 100));
    }

    // Only clear event IDs for classes that were successfully deleted
    for (const id of deletedIds) {
      updateEventId(id, null);
    }

    if (errors.length === 0) {
      setSyncStatus('idle');
    } else {
      setSyncStatus('error');
      setSyncError(`Failed to delete ${errors.length} event(s). The remaining events were removed.`);
    }
  }, [accessToken, refreshAccessToken, classes, updateEventId]);

  const isSynced = classes.length > 0 && classes.every(c => c.calendarEventId);

  return { syncAll, unsyncAll, syncStatus, syncProgress, syncError, syncedCount, isSynced };
}
