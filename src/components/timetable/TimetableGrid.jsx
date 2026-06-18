import { useState } from 'react';
import { useTimetable } from '../../context/TimetableContext';
import ClassCard from './ClassCard';
import AddClassModal from './AddClassModal';
import { DAYS, DAYS_SHORT } from '../../utils/dateHelpers';

export default function TimetableGrid() {
  const { classes, addClass, editClass, deleteClass } = useTimetable();
  const [modalOpen,  setModalOpen]  = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [defaultDay, setDefaultDay] = useState('MONDAY');

  const openAdd = (day) => {
    setEditTarget(null);
    setDefaultDay(day);
    setModalOpen(true);
  };

  const openEdit = (cls) => {
    setEditTarget(cls);
    setModalOpen(true);
  };

  const handleSave = (cls) => {
    if (editTarget) editClass(cls);
    else addClass(cls);
  };

  const classesByDay = (day) => classes.filter(c => c.dayOfWeek === day);

  return (
    <>
      {/* Desktop grid (Mon–Sat) */}
      <div style={{ overflowX: 'auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, 1fr)',
          gap: '1px',
          background: 'var(--color-border)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          minWidth: 640,
        }}>
          {/* Day headers */}
          {DAYS.slice(0, 6).map((day, i) => (
            <div key={day} style={{
              background: 'var(--color-surface)',
              padding: '0.75rem 0.5rem',
              textAlign: 'center',
            }}>
              <span style={{
                display: 'block', fontSize: '0.72rem', fontWeight: 800,
                color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em',
              }}>{DAYS_SHORT[i]}</span>
            </div>
          ))}

          {/* Class columns */}
          {DAYS.slice(0, 6).map((day) => (
            <div key={day} style={{
              background: 'var(--color-card)',
              minHeight: 180,
              padding: '0.5rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
            }}>
              {classesByDay(day).map(cls => (
                <ClassCard
                  key={cls.id}
                  cls={cls}
                  onClick={() => openEdit(cls)}
                  onDelete={deleteClass}
                />
              ))}
              <button
                id={`add-class-${day.toLowerCase()}`}
                onClick={() => openAdd(day)}
                style={{
                  marginTop: 'auto',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: '0.3rem', padding: '0.4rem', borderRadius: 'var(--radius-md)',
                  background: 'transparent', border: '1px dashed var(--color-border-light)',
                  color: 'var(--color-text-faint)', fontSize: '0.72rem', fontWeight: 600,
                  cursor: 'pointer', transition: 'all var(--transition-fast)',
                  width: '100%',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--color-primary)'; e.currentTarget.style.color = 'var(--color-primary)'; e.currentTarget.style.background = 'rgba(99,102,241,0.05)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--color-border-light)'; e.currentTarget.style.color = 'var(--color-text-faint)'; e.currentTarget.style.background = 'transparent'; }}
                aria-label={`Add class on ${day}`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Add
              </button>
            </div>
          ))}
        </div>
      </div>

      <AddClassModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        editClass={editTarget ? { ...editTarget } : { dayOfWeek: defaultDay }}
      />
    </>
  );
}
