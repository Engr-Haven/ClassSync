import { formatTime } from '../../utils/dateHelpers';

export default function ClassCard({ cls, onClick, onDelete, compact = false }) {
  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${cls.name}"?`)) onDelete(cls.id);
  };

  if (compact) {
    return (
      <div
        onClick={onClick}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0.75rem 1rem',
          background: cls.color + '12',
          border: `1px solid ${cls.color}30`,
          borderLeft: `4px solid ${cls.color}`,
          borderRadius: 'var(--radius-md)',
          cursor: 'pointer',
          transition: 'all var(--transition-fast)',
          gap: '0.75rem',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = cls.color + '22'; e.currentTarget.style.transform = 'translateX(3px)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = cls.color + '12'; e.currentTarget.style.transform = 'none'; }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 700, fontSize: '0.875rem', color: cls.color, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {cls.code && <span style={{ color: 'var(--color-text-muted)', marginRight: '0.4rem', fontWeight: 600 }}>{cls.code}</span>}
            {cls.name}
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>
            {cls.dayOfWeek.charAt(0) + cls.dayOfWeek.slice(1).toLowerCase()} &bull; {formatTime(cls.startTime)} – {formatTime(cls.endTime)}
            {cls.location && ` &bull; ${cls.location}`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.35rem', flexShrink: 0 }}>
          {cls.calendarEventId && (
            <span title="Synced to Google Calendar" style={{ color: 'var(--color-success)', lineHeight: 1 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M20 6L9 17l-5-5"/>
              </svg>
            </span>
          )}
          <button
            onClick={handleDelete}
            className="btn btn-icon"
            style={{ width: 28, height: 28, background: 'transparent', border: 'none', color: 'var(--color-text-faint)' }}
            title="Delete class"
            aria-label="Delete class"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>
      </div>
    );
  }

  // Grid / chip variant
  return (
    <div
      onClick={onClick}
      className="class-card-chip"
      style={{
        background: cls.color + '1a',
        color: cls.color,
        cursor: 'pointer',
        position: 'relative',
      }}
      title={`${cls.name} | ${formatTime(cls.startTime)} – ${formatTime(cls.endTime)}${cls.location ? ' | ' + cls.location : ''}`}
    >
      <p style={{ fontWeight: 700, fontSize: '0.75rem', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {cls.code || cls.name}
      </p>
      <p style={{ fontSize: '0.68rem', opacity: 0.8, marginTop: '2px' }}>
        {formatTime(cls.startTime)}
      </p>
    </div>
  );
}
