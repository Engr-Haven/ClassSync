import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/auth/GoogleSignInButton';
import Spinner from '../components/ui/Spinner';

const features = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
        <path d="M8 14h.01M12 14h.01M16 14h.01" />
      </svg>
    ),
    title: 'Timetable Manager',
    desc: 'Enter your full weekly schedule with times, rooms, and lecturers in one place.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
      </svg>
    ),
    title: 'One-Click Sync',
    desc: 'Instantly push your entire schedule as recurring events to Google Calendar.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 01-3.46 0" />
      </svg>
    ),
    title: 'Smart Reminders',
    desc: 'Automatic popup and email reminders so you never miss another lecture.',
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
    ),
    title: 'Secure Google Auth',
    desc: 'Sign in with your Google account — no new passwords, no personal data stored.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spinner size={40} />
      </div>
    );
  }

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return (
    <>
      {/* ── Hero ── */}
      <section className="hero-bg" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '5rem 1.5rem 4rem' }}>
        <div className="animate-fade-in" style={{ maxWidth: 680 }}>
          {/* Badge */}
          <div className="badge badge-primary animate-fade-in" style={{ display: 'inline-flex', marginBottom: '1.5rem', fontSize: '0.78rem' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Timetable → Google Calendar in seconds
          </div>

          {/* Headline */}
          <h1 style={{ fontSize: 'clamp(2.2rem, 6vw, 3.8rem)', fontWeight: 900, lineHeight: 1.1, marginBottom: '1.25rem', color: 'var(--color-text)' }}>
            Never miss a class{' '}
            <span className="gradient-text">again.</span>
          </h1>

          <p className="delay-100 animate-fade-in" style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)', color: 'var(--color-text-muted)', marginBottom: '2.5rem', lineHeight: 1.7, maxWidth: 520, margin: '0 auto 2.5rem' }}>
            ClassSync turns your weekly timetable into recurring Google Calendar events — complete with automatic reminders.
          </p>

          {/* CTA */}
          <div className="delay-200 animate-fade-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            <GoogleSignInButton size="lg" />
            <p style={{ fontSize: '0.775rem', color: 'var(--color-text-faint)' }}>
              Free • No signup required • Uses your Google account
            </p>
          </div>
        </div>

        {/* Floating preview card */}
        <div className="animate-float delay-300" style={{ marginTop: '4rem', maxWidth: 560, width: '100%' }}>
          <div className="card-glass" style={{ padding: '1.25rem', borderRadius: 'var(--radius-xl)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                {['#ef4444', '#f59e0b', '#10b981'].map(c => (
                  <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                ))}
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-faint)', fontWeight: 500 }}>ClassSync Dashboard</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '6px' }}>
              {[
                { day: 'Mon', classes: [{ n: 'CSC101', c: '#6366f1' }, { n: 'MTH201', c: '#06b6d4' }] },
                { day: 'Tue', classes: [{ n: 'PHY101', c: '#10b981' }] },
                { day: 'Wed', classes: [{ n: 'CSC101', c: '#6366f1' }, { n: 'ENG301', c: '#f59e0b' }] },
                { day: 'Thu', classes: [{ n: 'MTH201', c: '#06b6d4' }] },
                { day: 'Fri', classes: [{ n: 'CSC201', c: '#a855f7' }, { n: 'PHY101', c: '#10b981' }] },
              ].map(col => (
                <div key={col.day}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 800, color: 'var(--color-text-faint)', textAlign: 'center', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{col.day}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                    {col.classes.map(cls => (
                      <div key={cls.n} style={{ background: cls.c + '22', borderLeft: `3px solid ${cls.c}`, borderRadius: '4px', padding: '5px 6px' }}>
                        <span style={{ fontSize: '0.65rem', fontWeight: 700, color: cls.c }}>{cls.n}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--color-surface)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            Everything you need
          </h2>
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginBottom: '3rem' }}>
            Set up once, attend every class.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
            {features.map((f, i) => (
              <div key={f.title} className={`card animate-fade-in delay-${(i + 1) * 100}`} style={{ padding: '1.5rem' }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 'var(--radius-md)',
                  background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--color-primary-light)', marginBottom: '1rem',
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontWeight: 700, marginBottom: '0.4rem', fontSize: '0.95rem' }}>{f.title}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ── */}
      <section style={{ padding: '5rem 1.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '1rem' }}>
          Ready to sync your schedule?
        </h2>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
          It takes less than 2 minutes to set up your entire semester.
        </p>
        <GoogleSignInButton size="lg" />
      </section>
    </>
  );
}
