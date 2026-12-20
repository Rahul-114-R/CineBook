import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';
import AuthShell, { AuthBrand } from '../../components/AuthShell';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [welcomeUser, setWelcomeUser] = useState(null);

  useEffect(() => {
    if (!welcomeUser) return;
    const t = setTimeout(() => navigate('/', { replace: true }), 2400);
    return () => clearTimeout(t);
  }, [welcomeUser, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      setWelcomeUser(user);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AuthShell>
      <AuthBrand />

      <h1 className="font-display text-3xl font-bold tracking-wide text-white">
        Welcome <span className="gold-text">back</span>
      </h1>
      <p className="mb-6 mt-1 text-sm text-white/50">
        Sign in to unlock shows, seats and snacks.
      </p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Email or username</label>
          <input
            type="text"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input"
            placeholder="you@example.com or your username"
            autoComplete="username"
          />
        </div>
        <div>
          <label className="label">Password</label>
          <input
            type="password"
            required
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="input"
            placeholder="••••••••"
            autoComplete="current-password"
          />
        </div>

        <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
          {busy ? 'Starting the projector…' : 'Enter the Cinema'}
        </button>
      </form>

      {/* Cancel + Forgot password at the bottom */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate('/', { replace: true })}
          className="btn-dark !py-2.5"
        >
          ↩ Cancel
        </button>
        <Link to="/forgot-password" className="btn-ghost !py-2.5">
          Forgot password?
        </Link>
      </div>

      <div className="mt-6 rounded-xl border border-white/5 bg-midnight-800/60 p-4 text-xs text-white/40">
        <p className="mb-1 font-semibold text-white/60">Demo accounts (password: <code className="text-cine-gold">password</code>)</p>
        <p>Admin: <code className="text-cine-gold">admin</code> · admin@cinebook.com</p>
        <p>Manager: <code className="text-cine-gold">rohit.manager</code> · manager@cinebook.com</p>
        <p>Users: <code className="text-cine-gold">ravi</code>, <code className="text-cine-gold">sneha</code>, <code className="text-cine-gold">arjun</code>, <code className="text-cine-gold">meera</code>, <code className="text-cine-gold">kabir</code>, <code className="text-cine-gold">ananya</code>, <code className="text-cine-gold">vikram</code>, <code className="text-cine-gold">neha</code> @ example.com</p>
      </div>

      <p className="mt-5 text-center text-sm text-white/50">
        New here?{' '}
        <Link to="/register" className="text-cine-gold hover:underline">
          Create an account
        </Link>
      </p>
      </AuthShell>

      {welcomeUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-b from-midnight-950 via-[#0a1022] to-black">
          <div className="animate-welcome-in px-6 text-center">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-cine-gold/15 text-4xl shadow-glow">
              🎬
            </div>
            <h2 className="font-display text-4xl font-bold leading-tight tracking-wide text-white sm:text-5xl">
              Welcome <span className="gold-text">back</span>,
              <br />
              <span className="gold-text">{welcomeUser.name}</span>
            </h2>
            <p className="mt-3 text-sm text-white/50">Your cinematic experience awaits…</p>
            <div className="mx-auto mt-8 h-1 w-52 overflow-hidden rounded-full bg-white/10">
              <div className="h-full bg-cine-gold animate-welcome-bar" />
            </div>
          </div>
        </div>
      )}
    </>
  );
}