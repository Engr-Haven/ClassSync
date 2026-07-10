import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ui/Toast';

export function useSignInHandler() {
  const { signIn } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSignIn = useCallback(async () => {
    setLoading(true);
    try {
      await signIn();
      addToast('Welcome to ClassSync!', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.message?.includes('popup_closed')
        ? 'Sign-in cancelled.'
        : err.message || 'Sign-in failed. Please try again.';
      addToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  }, [signIn, addToast, navigate]);

  return { loading, handleSignIn };
}
