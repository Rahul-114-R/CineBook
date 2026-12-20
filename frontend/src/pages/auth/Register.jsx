import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';
import AuthShell, { AuthBrand } from '../../components/AuthShell';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    setBusy(true);
    try {
      const user = await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      });
      toast.success(`Account created. Welcome, ${user.name}!`);
      navigate('/');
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
        Join the <span className="gold-text">show</span>
      </h1>
      <p className="mb-6 mt-1 text-sm text-white/50">
        Create an account to book seats, snacks and more.
      </p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="input"
            placeholder="Aisha Sharma"
          />
        </div>
        <div>
          <label className="label">Email</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="input"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="label">Phone</label>
          <input
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="input"
            placeholder="+91 98765 43210"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input"
              placeholder="Min 6 chars"
            />
          </div>
          <div>
            <label className="label">Confirm</label>
            <input
              type="password"
              required
              value={form.confirm}
              onChange={(e) => setForm({ ...form, confirm: e.target.value })}
              className="input"
              placeholder="Repeat"
            />
          </div>
        </div>

        <button type="submit" className="btn-primary w-full !py-3" disabled={busy}>
          {busy ? 'Getting your seat…' : 'Create account'}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-white/5 bg-midnight-800/60 p-4 text-xs text-white/40">
        <p className="mb-1 font-semibold text-white/60">Why sign up?</p>
        <p>3D seat picking · snack pre-ordering · instant e-tickets · loyalty perks.</p>
      </div>

      <p className="mt-5 text-center text-sm text-white/50">
        Already have an account?{' '}
        <Link to="/login" className="text-cine-gold hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}