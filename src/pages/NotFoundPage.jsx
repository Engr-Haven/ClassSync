import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  return (
    <div style={{
      minHeight: '80vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2rem',
    }}>
      <div style={{ fontSize: '5rem', fontWeight: 900, color: 'var(--color-border-light)', lineHeight: 1, marginBottom: '1rem' }}>
        404
      </div>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>Page not found</h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
        This page doesn't exist.
      </p>
      <Link to={isAuthenticated ? '/dashboard' : '/'} className="btn btn-primary">
        Go home
      </Link>
    </div>
  );
}
