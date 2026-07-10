import { useCalendarSync } from '../../hooks/useCalendarSync';
import { useTimetable } from '../../context/TimetableContext';
import { useToast } from '../ui/Toast';
import Spinner from '../ui/Spinner';
import ConfirmDialog, { useConfirm } from '../ui/ConfirmDialog';

export default function SyncButton() {
  const { classes, semesterStart, semesterEnd, reminders } = useTimetable();
  const { syncAll, unsyncAll, syncStatus, syncProgress, syncError, syncedCount, isSynced } = useCalendarSync();
  const { addToast } = useToast();
  const [confirmProps, askConfirm] = useConfirm();

  const hasClasses = classes.length > 0;
  const hasSemester = semesterStart && semesterEnd && semesterStart < semesterEnd;
  const hasReminders = reminders.length > 0;
  const canSync = hasClasses && hasSemester && hasReminders;
  const isSyncing = syncStatus === 'syncing';

  const handleSync = async () => {
    try {
      const result = await syncAll();
      if (result.success) {
        addToast(`✓ ${classes.length} class${classes.length > 1 ? 'es' : ''} synced to Google Calendar!`, 'success', 6000);
      } else {
        addToast(result.error || 'Sync failed. Please try again.', 'error');
      }
    } catch (err) {
      addToast(err?.message || 'Sync failed. Please try again.', 'error');
    }
  };

  const handleUnsync = async () => {
    const ok = await askConfirm({
      title: 'Remove from Google Calendar?',
      message: 'This will delete all ClassSync events from your Google Calendar. You can re-sync them at any time.',
      confirmLabel: 'Remove events',
      danger: true,
    });
    if (!ok) return;
    try {
      await unsyncAll();
      addToast('All events removed from Google Calendar.', 'info');
    } catch (err) {
      addToast(err?.message || 'Failed to remove events.', 'error');
    }
  };

  /* Validation hints */
  const hints = [];
  if (!hasClasses) hints.push('Add at least one class');
  if (!hasSemester) hints.push('Set valid semester dates');
  if (!hasReminders) hints.push('Choose a reminder time');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* Sync progress bar */}
      {isSyncing && (
        <div>
          <div className="sync-progress-bar">
            <div className="sync-progress-fill" style={{ width: `${syncProgress}%` }} />
          </div>
          <p style={{ fontSize: '0.775rem', color: 'var(--color-text-muted)', marginTop: '0.4rem' }}>
            Syncing {syncedCount} of {classes.length} classes…
          </p>
        </div>
      )}

      {/* Error state */}
      {syncStatus === 'error' && syncError && (
        <div style={{
          display: 'flex', gap: '0.5rem', padding: '0.75rem', borderRadius: 'var(--radius-md)',
          background: 'var(--color-error-dim)', border: '1px solid rgba(239,68,68,0.25)',
          fontSize: '0.82rem', color: 'var(--color-error)',
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" />
          </svg>
          {syncError}
        </div>
      )}

      {/* Validation hints */}
      {!canSync && hints.length > 0 && (
        <ul style={{ margin: 0, padding: '0 0 0 1.2rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          {hints.map(h => <li key={h}>{h}</li>)}
        </ul>
      )}

      {/* Main button */}
      <button
        id="sync-calendar-btn"
        onClick={handleSync}
        disabled={!canSync || isSyncing}
        className="btn btn-primary btn-lg"
        style={{ width: '100%', justifyContent: 'center', gap: '0.6rem' }}
      >
        {isSyncing ? (
          <><Spinner size={20} color="#fff" /> Syncing…</>
        ) : syncStatus === 'success' || isSynced ? (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            Re-sync to Google Calendar
          </>
        ) : (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
            </svg>
            Sync to Google Calendar
          </>
        )}
      </button>

      {/* Unsync button */}
      {isSynced && !isSyncing && (
        <button
          id="unsync-btn"
          onClick={handleUnsync}
          className="btn btn-danger"
          style={{ width: '100%', justifyContent: 'center' }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
          </svg>
          Remove from Google Calendar
        </button>
      )}

      <ConfirmDialog {...confirmProps} />
    </div>
  );
}
