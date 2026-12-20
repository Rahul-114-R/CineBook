import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';

export default function Profile() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ name: '', phone: '', profile_image: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get('/profile').then(({ data }) => {
      setData(data.data);
      const p = data.data.profile;
      setForm({ name: p.name, phone: p.phone || '', profile_image: p.profile_image || '' });
    }).catch((e) => toast.error(e.message));
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/profile', form);
      toast.success('Profile updated');
      await refresh();
      const fresh = await api.get('/profile');
      setData(fresh.data.data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return <p className="text-center py-20">Please sign in.</p>;
  if (!data) return <LoadingScreen />;

  const stats = data.stats;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="section-title mb-6">My Profile</h1>

      {/* Stat cards */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ['🎟️', stats.bookings, 'Total bookings'],
          ['⭐', stats.reviews, 'Reviews posted'],
          ['❤️', stats.favorites, 'Favorites'],
          ['🔔', stats.unreadNotifications, 'Unread alerts'],
        ].map(([icon, value, label]) => (
          <div key={label} className="card p-4 text-center">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-[11px] text-white/40 uppercase tracking-wider mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-1">
        {/* Edit form */}
        <form onSubmit={save} className="card p-6 space-y-4">
          <h3 className="label">Account details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Email (cannot change)</label>
            <input value={user.email} disabled className="input opacity-60" />
          </div>
          <div>
            <label className="label">Avatar URL</label>
            <input
              value={form.profile_image}
              onChange={(e) => setForm({ ...form, profile_image: e.target.value })}
              className="input"
              placeholder="https://…"
            />
          </div>
          <button className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </form>

        {/* Recent bookings */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="label">Recent bookings</h3>
            <Link to="/profile/bookings" className="text-sm text-cine-gold hover:underline">
              View all →
            </Link>
          </div>
          {data.recentBookings.length === 0 ? (
            <p className="text-white/40 text-sm">No bookings yet. Book a movie to get started!</p>
          ) : (
            <div className="space-y-3">
              {data.recentBookings.map((b) => (
                <Link
                  key={b.booking_id}
                  to={`/profile/bookings/${b.booking_id}`}
                  className="flex items-center justify-between rounded-xl border border-white/5 bg-midnight-800/60 p-3 hover:border-cine-gold/30 transition"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{b.movie_title}</div>
                    <div className="text-xs text-white/40">
                      {b.theatre_name} · {b.show_date} · {b.start_time?.slice(0, 5)}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`chip ${statusColor(b.status)}`}>{b.status}</span>
                    <div className="text-xs text-white/50 mt-1">₹{b.total_amount}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function statusColor(status) {
  const map = {
    PENDING: 'bg-yellow-500/15 text-yellow-400',
    CONFIRMED: 'bg-emerald-500/15 text-emerald-400',
    COMPLETED: 'bg-sky-500/15 text-sky-400',
    CANCELLED: 'bg-cine-red/15 text-cine-red',
  };
  return map[status] || 'bg-white/10 text-white/60';
}