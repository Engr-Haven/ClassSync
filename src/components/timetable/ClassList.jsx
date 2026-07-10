import { useState, forwardRef, useImperativeHandle } from 'react';
import { useTimetable } from '../../context/TimetableContext';
import ClassCard from './ClassCard';
import AddClassModal from './AddClassModal';
import ConfirmDialog, { useConfirm } from '../ui/ConfirmDialog';
import { DAYS } from '../../utils/dateHelpers';

const ClassList = forwardRef(function ClassList(_props, ref) {
  const { classes, addClass, editClass, deleteClass } = useTimetable();
  const [confirmProps, askConfirm] = useConfirm();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  const handleDelete = async (id, name) => {
    const ok = await askConfirm({
      title: 'Delete Class?',
      message: `Are you sure you want to delete "${name}"?`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (ok) deleteClass(id);
  };

  useImperativeHandle(ref, () => ({
    openAdd: () => openAdd(),
  }));

  const openEdit = (cls) => { setEditTarget(cls); setModalOpen(true); };
  const openAdd = () => { setEditTarget(null); setModalOpen(true); };

  const handleSave = (cls) => {
    if (editTarget) editClass(cls);
    else addClass(cls);
  };

  const sortedClasses = [...classes].sort((a, b) => {
    const di = DAYS.indexOf(a.dayOfWeek) - DAYS.indexOf(b.dayOfWeek);
    if (di !== 0) return di;
    return a.startTime.localeCompare(b.startTime);
  });

  const modal = (
    <AddClassModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSave={handleSave} editClass={editTarget} />
  );

  if (classes.length === 0) {
    return (
      <>
        <div style={{
          textAlign: 'center', padding: '3rem 1rem',
          background: 'var(--color-card)', borderRadius: 'var(--radius-lg)',
          border: '1px dashed var(--color-border-light)',
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1rem',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.8" strokeLinecap="round">
              <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" /><line x1="12" y1="14" x2="12" y2="18" /><line x1="10" y1="16" x2="14" y2="16" />
            </svg>
          </div>
          <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--color-text)', marginBottom: '0.35rem' }}>No classes yet</p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
            Add your first class to get started
          </p>
          <button id="add-first-class-btn" className="btn btn-primary" onClick={openAdd}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Class
          </button>
        </div>

        {modal}
      </>
    );
  }

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {sortedClasses.map(cls => (
          <ClassCard
            key={cls.id}
            cls={cls}
            onClick={() => openEdit(cls)}
            onDelete={handleDelete}
            compact
          />
        ))}
      </div>

      {modal}
      <ConfirmDialog {...confirmProps} />
    </>
  );
});

export default ClassList;
