import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../components/Toast';
import AuthShell, { AuthBrand } from '../../components/AuthShell';

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [step, setStep] = useState('request');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const requestReset = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResetToken(data.data.demoResetToken || data.data.resetToken || '');
      toast.success('Reset link generated');
      setStep('reset');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  const doReset = async (e) => {
    e.preventDefault();
    if (password.length < 6) return toast.error('Password must be at least 6 characters');
    if (password !== confirm) return toast.error('Passwords do not match');
    setBusy(true);
    try {
      await api.post('/auth/reset-password', { token: resetToken, password });
      toast.success('Password updated. You can now sign in.');
      setStep('done');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <AuthBrand />

      <h1 className="font-display text-3xl font-bold tracking-wide text-white">
        Reset <span className="gold-text">password</span>
      </h1>

      {step === 'request' && (
        <>
          <p className="mb-6 mt-1 text-sm text-white/50">
            Enter your email and we will prepare a reset link.
          </p>
          <form onSubmit={requestReset} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="you@example.com"
            />
            <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
              {busy ? 'Sending…' : 'Generate reset link'}
            </button>
          </form>
        </>
      )}

      {step === 'reset' && (
        <>
          <p className="mb-6 mt-1 text-sm text-white/50">
            Set your new password for <span className="text-cine-gold">{email}</span>
          </p>
          <form onSubmit={doReset} className="space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="New password"
            />
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input"
              placeholder="Confirm password"
            />
            <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
              {busy ? 'Updating…' : 'Update password'}
            </button>
          </form>
        </>
      )}

      {step === 'done' && (
        <div className="mt-2 text-center space-y-4">
          <div className="text-4xl">✅</div>
          <p className="text-white/60">All set. Your password has been updated.</p>
          <Link to="/login" className="btn-primary w-full">
            Go to sign in
          </Link>
        </div>
      )}

      <p className="mt-5 text-center text-sm text-white/50">
        <Link to="/login" className="text-cine-gold hover:underline">
          ← Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}