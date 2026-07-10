import { Component } from 'react';

/**
 * ErrorBoundary — catches uncaught render errors anywhere in the tree
 * and shows a friendly fallback instead of a blank white screen.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ClassSync] Unhandled render error:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
        background: 'var(--color-bg)',
        color: 'var(--color-text)',
      }}>
        <div style={{
          width: 56, height: 56,
          borderRadius: '12px',
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: '1.25rem',
          color: 'var(--color-error)',
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h1 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '0.5rem' }}>Something went wrong</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: '1.5rem', maxWidth: 400, lineHeight: 1.6 }}>
          ClassSync encountered an unexpected error. Your timetable data is still saved.
        </p>
        {this.state.error?.message && (
          <pre style={{
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: '8px',
            padding: '0.75rem 1rem',
            fontSize: '0.78rem',
            color: 'var(--color-text-muted)',
            maxWidth: 480,
            overflow: 'auto',
            marginBottom: '1.5rem',
            textAlign: 'left',
          }}>
            {this.state.error.message}
          </pre>
        )}
        <button
          className="btn btn-primary"
          onClick={() => window.location.reload()}
        >
          Reload page
        </button>
      </div>
    );
  }
}
