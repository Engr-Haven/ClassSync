/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

const AuthContext = createContext(null);

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
const CALENDAR_SCOPE = 'https://www.googleapis.com/auth/calendar';

if (!GOOGLE_CLIENT_ID) {
  throw new Error('VITE_GOOGLE_CLIENT_ID environment variable is required');
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const tokenClientRef = useRef(null);
  const resolveRef = useRef(null);
  const rejectRef = useRef(null);
  const pendingRef = useRef(false);
  const mountedRef = useRef(true);

  /* ── Load Google Identity Services script ── */
  useEffect(() => {
    mountedRef.current = true;
    const existing = document.getElementById('gsi-script');
    if (existing) { setLoading(false); return; } // eslint-disable-line react-hooks/set-state-in-effect

    const script = document.createElement('script');
    script.id = 'gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => { if (mountedRef.current) setLoading(false); };
    script.onerror = () => { if (mountedRef.current) setLoading(false); };
    document.body.appendChild(script);
    return () => { mountedRef.current = false; };
  }, []);

  /* ── Restore session from localStorage ── */
  useEffect(() => {
    try {
      const saved = localStorage.getItem('classsync_auth');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.expires_at && Date.now() < parsed.expires_at) {
          setUser(parsed.user); // eslint-disable-line react-hooks/set-state-in-effect
          setAccessToken(parsed.accessToken);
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
        const newToken = response.access_token;

        fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${newToken}` },
        })
          .then(r => r.json())
          .then(info => {
            if (!mountedRef.current) return;
            const userData = {
              name: info.name || 'Student',
              email: info.email || '',
              picture: info.picture || '',
            };
            setUser(userData);
            setAccessToken(newToken);
            localStorage.setItem('classsync_auth', JSON.stringify({
              user: userData,
              accessToken: newToken,
              expires_at: expiresAt,
            }));
            // Resolve with the new access token so callers can use it
            // immediately without waiting for a React state re-render.
            resolveRef.current?.(newToken);
          })
          .catch(err => rejectRef.current?.(err));
      },
    });
  }, []);

  /* ── Auto-init token client when GIS loads with a restored session ── */
  useEffect(() => {
    if (!loading && user) initTokenClient();
  }, [loading, user, initTokenClient]);

  const refreshAccessToken = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!window.google || !tokenClientRef.current) {
        reject(new Error('Google Identity Services not available'));
        return;
      }
      resolveRef.current = resolve;
      rejectRef.current = reject;
      tokenClientRef.current.requestAccessToken({ prompt: '' });
    });
  }, []);

  const signIn = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (!window.google) {
        reject(new Error('Google Identity Services not loaded'));
        return;
      }
      if (pendingRef.current) {
        reject(new Error('Sign-in already in progress'));
        return;
      }
      pendingRef.current = true;
      initTokenClient();
      resolveRef.current = resolve;
      rejectRef.current = reject;
      tokenClientRef.current?.requestAccessToken({ prompt: 'consent' });
    }).finally(() => { pendingRef.current = false; });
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
    refreshAccessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
