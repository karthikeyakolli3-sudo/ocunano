import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useStore } from '../lib/store';
import { api } from '../lib/api';

const formatPrice = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function ResetPassword() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user } = useStore();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      navigate('/');
    }
  }, [token, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    if (!token) {
      setError('Invalid reset link.');
      setLoading(false);
      return;
    }

    try {
      await api.auth.resetPassword({ token, password });
      setSuccess(true);
      setTimeout(() => navigate('/'), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-extrabold tracking-tight mb-8">Reset Password</h1>

      {success ? (
        <div className="bg-green-500/20 border border-green-500/50 rounded-3xl p-8 text-center mb-8">
          <p className="text-green-400 text-lg">Password reset successful!</p>
          <p className="text-slate-400 text-sm">You can now log in with your new password.</p>
          <br />
          <Link to="/" className="inline-block mt-4 px-6 py-3 rounded-xl bg-brand-blue text-white font-semibold hover:bg-brand-blue/90 transition-colors">
            Go to Home
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 max-w-md mx-auto space-y-6">
          <input
            type="hidden"
            value={token}
            defaultValue={token}
          />

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">New Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full bg-slate-800/50 border border-slate-700/80 rounded-xl px-4 py-3 text-brand-sage placeholder-slate-500 focus:outline-none focus:border-brand-blue transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">Confirm Password</label>
            <input
              type="password"
              placeholder="••••••••"
              required
              className="w-full bg-slate-800/50 border border-slate-700/80 rounded-xl px-4 py-3 text-brand-sage placeholder-slate-500 focus:outline-none focus:border-brand-blue transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand-blue hover:bg-brand-blue/90 text-white font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <p>Reset password</p>
            )}
          </button>
        </form>
      )}
    </div>
  );
}