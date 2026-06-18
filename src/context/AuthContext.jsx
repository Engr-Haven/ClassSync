/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

const AuthContext = createContext(null);

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const tokenClientRef = useRef(null);
  const resolveRef = useRef(null);
  const rejectRef = useRef(null);

  /* ── Load Google Identity Services script ── */
  useEffect(() => {
    const existing = document.getElementById('gsi-script');
    if (existing) { queueMicrotask(() => setLoading(false)); return; }

    const script = document.createElement('script');
    script.id = 'gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => setLoading(false);
    script.onerror = () => setLoading(false);
    document.body.appendChild(script);
  }, []);

  /* ── Restore session from localStorage ── */
  useEffect(() => {
    try {
      const saved = localStorage.getItem('classsync_auth');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Token expiry check (expires_at stored as ms timestamp)
        if (parsed.expires_at && Date.now() < parsed.expires_at) {
          queueMicrotask(() => {
            setUser(parsed.user);
            setAccessToken(parsed.accessToken);
          });
        } else {
          localStorage.removeItem('classsync_auth');
        }
      }
    } catch { /* ignore */ }
  }, []);

  /* ── Initialise token client after GIS loads ── */
  const initTokenClient = useCallback(() => {
    if (!window.google || tokenClientRef.current) return;
    tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: `openid email profile ${CALENDAR_SCOPE}`,
      callback: (response) => {
        if (response.error) {
          rejectRef.current?.(new Error(response.error));
          return;
        }

        const expiresAt = Date.now() + (response.expires_in ?? 3600) * 1000;

        // Decode user info from id_token (JWT — no verify needed client-side)
        fetch(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${response.access_token}`)
          .then(r => r.json())
          .then(info => {
            const userData = {
              name: info.name || 'Student',
              email: info.email || '',
              picture: info.picture || '',
            };
            setUser(userData);
            setAccessToken(response.access_token);
            localStorage.setItem('classsync_auth', JSON.stringify({
              user: userData,
              accessToken: response.access_token,
              expires_at: expiresAt,
            }));
            resolveRef.current?.(userData);
          })
          .catch(err => rejectRef.current?.(err));
      },
    });
  }, []);

  const signIn = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!window.google) {
        reject(new Error('Google Identity Services not loaded'));
        return;
      }
      initTokenClient();
      resolveRef.current = resolve;
      rejectRef.current = reject;
      tokenClientRef.current?.requestAccessToken({ prompt: 'consent' });
    });
  }, [initTokenClient]);

  const signOut = useCallback(() => {
    if (accessToken && window.google) {
      window.google.accounts.oauth2.revoke(accessToken, () => { });
    }
    setUser(null);
    setAccessToken(null);
    localStorage.removeItem('classsync_auth');
  }, [accessToken]);

  const value = {
    user,
    accessToken,
    isAuthenticated: !!user && !!accessToken,
    loading,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
