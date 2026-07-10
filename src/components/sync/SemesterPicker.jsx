import { useTimetable } from '../../context/TimetableContext';
import { formatDisplayDate } from '../../utils/dateHelpers';

export default function SemesterPicker() {
  const { semesterStart, semesterEnd, setSemester } = useTimetable();

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const handleStart = (e) => setSemester(e.target.value, semesterEnd);
  const handleEnd = (e) => setSemester(semesterStart, e.target.value);

  const isValid = semesterStart && semesterEnd && semesterStart < semesterEnd;
  const duration = isValid
    ? Math.round((new Date(semesterEnd).getTime() - new Date(semesterStart).getTime()) / (1000 * 60 * 60 * 24 * 7))
    : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
        <div className="form-group">
          <label className="form-label" htmlFor="semester-start">Semester Start</label>
          <input
            id="semester-start"
            type="date"
            className="form-input"
            value={semesterStart}
            min={today}
            onChange={handleStart}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="semester-end">Semester End</label>
          <input
            id="semester-end"
            type="date"
            className="form-input"
            value={semesterEnd}
            min={semesterStart || today}
            onChange={handleEnd}
            style={semesterStart && semesterEnd && semesterStart >= semesterEnd
              ? { borderColor: 'var(--color-error)', boxShadow: '0 0 0 3px rgba(239,68,68,0.12)' }
              : {}}
          />
        </div>
      </div>

      {semesterStart && semesterEnd && semesterStart >= semesterEnd && (
        <p style={{ fontSize: '0.775rem', color: 'var(--color-error)' }}>
          End date must be after start date.
        </p>
      )}

      {isValid && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '0.6rem',
          padding: '0.625rem 0.875rem',
          background: 'var(--color-success-dim)',
          border: '1px solid rgba(16,185,129,0.2)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.8rem', color: 'var(--color-success)',
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" /><path d="M8 12l3 3 5-5" />
          </svg>
          {formatDisplayDate(semesterStart)} → {formatDisplayDate(semesterEnd)} &bull; {duration} weeks
        </div>
      )}
    </div>
  );
}
