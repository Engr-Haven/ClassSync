import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTimetable } from '../context/TimetableContext';
import TimetableGrid from '../components/timetable/TimetableGrid';
import ClassList from '../components/timetable/ClassList';
import AddClassModal from '../components/timetable/AddClassModal';
import FileUploadModal from '../components/timetable/FileUploadModal';
import SemesterPicker from '../components/sync/SemesterPicker';
import ReminderConfig from '../components/sync/ReminderConfig';
import SyncButton from '../components/sync/SyncButton';
import Spinner from '../components/ui/Spinner';

const TABS = ['Grid View', 'List View'];

export default function DashboardPage() {
  const { isAuthenticated, loading } = useAuth();
  const { classes } = useTimetable();
  const [activeTab, setActiveTab] = useState(0);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const { addClass } = useTimetable();

  if (loading) {
    return (
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size={40} />
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/" replace />;

  const synced = classes.filter(c => c.calendarEventId).length;

  return (
    <div className="page-content">
      {/* ── Page Header ── */}
      <div className="animate-fade-in" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              My Timetable
            </h1>
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
              {classes.length === 0
                ? 'Add your classes to get started'
                : `${classes.length} class${classes.length > 1 ? 'es' : ''} · ${synced} synced`}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <button
              id="upload-timetable-btn"
              className="btn btn-secondary"
              onClick={() => setUploadModalOpen(true)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/>
              </svg>
              Upload
            </button>
            <button
              id="add-class-header-btn"
              className="btn btn-primary"
              onClick={() => setAddModalOpen(true)}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
              Add Class
            </button>
          </div>
        </div>
      </div>

      {/* ── Main Layout ── */}
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start', flexWrap: 'wrap', maxWidth: '100%', overflowX: 'hidden' }}>

        {/* LEFT — Timetable */}
        <div className="animate-slide-up" style={{ flex: '1 1 400px', minWidth: 0, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Tab bar */}
          <div style={{ display: 'flex', gap: '4px', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', padding: '4px', border: '1px solid var(--color-border)', width: 'fit-content' }}>
            {TABS.map((t, i) => (
              <button
                key={t}
                id={`tab-${t.toLowerCase().replace(' ', '-')}`}
                onClick={() => setActiveTab(i)}
                style={{
                  padding: '0.4rem 1rem', borderRadius: '6px', border: 'none',
                  fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
                  background: activeTab === i ? 'var(--color-card)' : 'transparent',
                  color: activeTab === i ? 'var(--color-text)' : 'var(--color-text-muted)',
                  boxShadow: activeTab === i ? 'var(--shadow-sm)' : 'none',
                  transition: 'all var(--transition-fast)',
                }}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Timetable panel */}
          {activeTab === 0 ? <TimetableGrid /> : <ClassList />}
        </div>

        {/* RIGHT — Sync Panel */}
        <aside className="animate-slide-up delay-100" style={{ flex: '0 0 300px', maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>

          {/* Semester card */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: 'rgba(6,182,212,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2.2" strokeLinecap="round">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <h2 style={{ fontSize: '0.9rem', fontWeight: 700 }}>Semester Dates</h2>
            </div>
            <SemesterPicker />
          </div>

          {/* Reminders card */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: 'rgba(245,158,11,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-warning)" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
                </svg>
              </div>
              <h2 style={{ fontSize: '0.9rem', fontWeight: 700 }}>Reminders</h2>
            </div>
            <ReminderConfig />
          </div>

          {/* Sync card */}
          <div className="card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ width: 28, height: 28, borderRadius: 'var(--radius-sm)', background: 'rgba(99,102,241,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary-light)" strokeWidth="2.2" strokeLinecap="round">
                  <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
                </svg>
              </div>
              <h2 style={{ fontSize: '0.9rem', fontWeight: 700 }}>Google Calendar</h2>
            </div>
            <SyncButton />
          </div>

          {/* Info box */}
          <div style={{
            padding: '0.875rem', borderRadius: 'var(--radius-md)',
            background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)',
            fontSize: '0.775rem', color: 'var(--color-text-muted)', lineHeight: 1.6,
          }}>
            <strong style={{ color: 'var(--color-primary-light)', display: 'block', marginBottom: '0.3rem' }}>How it works</strong>
            Each class becomes a weekly recurring event in your Google Calendar for the entire semester.
            Your calendar app sends reminders automatically.
          </div>
        </aside>
      </div>

      <FileUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
      />

      <AddClassModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onSave={addClass}
        editClass={null}
      />
    </div>
  );
}
