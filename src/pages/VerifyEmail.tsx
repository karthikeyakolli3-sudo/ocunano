import React, { useEffect, useState } from 'react';
import { useSearchParams, useOutletContext } from 'react-router-dom';
import { useStore } from '../lib/store';
import { api } from '../lib/api';

export function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const ctx = useOutletContext();
  const setIsAuthOpen = (ctx as { setIsAuthOpen?: (open: boolean) => void }).setIsAuthOpen;
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('No verification token provided.');
      return;
    }
    (async () => {
      try {
        await api.auth.verifyEmail(token);
        setStatus('success');
        setMessage('Email verified successfully. You can now sign in.');
      } catch (err) {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Verification failed. Please try again.');
      }
    })();
  }, [token]);

  const goToSignIn = () => {
    if (typeof setIsAuthOpen === 'function') setIsAuthOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8">Verify Email</h1>

      <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center max-w-md mx-auto">
        {status === 'idle' && (
          <>
            <p className="text-slate-400 text-sm mb-6">Verifying your email address...</p>
          </>
        )}
        {status === 'success' && (
          <>
            <p className="text-brand-sage text-lg mb-4">{message}</p>
            <button
              onClick={goToSignIn}
              className="inline-block px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors"
            >
              Go to Sign In
            </button>
          </>
        )}
        {status === 'error' && (
          <>
            <p className="text-red-300 text-lg mb-4">{message}</p>
            <button
              onClick={goToSignIn}
              className="inline-block px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors"
            >
              Go to Sign In
            </button>
          </>
        )}
      </div>
    </div>
  );
}
