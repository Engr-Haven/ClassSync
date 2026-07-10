import { useCallback } from 'react';
import { useTimetable } from '../../context/TimetableContext';
import { formatReminder } from '../../utils/dateHelpers';

const PRESET_REMINDERS = [10, 30, 60, 1440];

export default function ReminderConfig() {
  const { reminders, setReminders } = useTimetable();

  const toggle = useCallback((minutes) => {
    const nextReminders = reminders.includes(minutes)
      ? reminders.filter(r => r !== minutes)
      : [...reminders, minutes].sort((a, b) => a - b);
    setReminders(nextReminders);
  }, [reminders, setReminders]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
        Google Calendar will send a popup notification before each class.
      </p>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {PRESET_REMINDERS.map(min => {
          const active = reminders.includes(min);
          return (
            <button
              key={min}
              id={`reminder-${min}`}
              type="button"
              onClick={() => toggle(min)}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.82rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: `1.5px solid ${active ? 'var(--color-primary)' : 'var(--color-border-light)'}`,
                background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
                color: active ? 'var(--color-primary-light)' : 'var(--color-text-muted)',
                transition: 'all var(--transition-fast)',
              }}
            >
              {formatReminder(min)} before
            </button>
          );
        })}
      </div>

      {reminders.length === 0 && (
        <p style={{ fontSize: '0.775rem', color: 'var(--color-warning)' }}>
          ⚠ Select at least one reminder time.
        </p>
      )}

      {reminders.length > 0 && (
        <p style={{ fontSize: '0.775rem', color: 'var(--color-text-faint)' }}>
          Active: {reminders.map(formatReminder).join(', ')} before class
        </p>
      )}
    </div>
  );
}
