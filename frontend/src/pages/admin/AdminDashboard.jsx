import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setData(data.data)).catch(() => {});
  }, []);

  if (!data) return <LoadingScreen />;

  const k = data.kpis || {};

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ['🎟️', k.total_bookings ?? 0, 'Total bookings'],
          ['💰', `₹${Number(k.total_revenue ?? 0).toLocaleString()}`, 'Total revenue'],
          ['👥', k.total_users ?? 0, 'Registered users'],
          ['🎬', k.active_movies ?? 0, 'Active movies'],
        ].map(([icon, value, label]) => (
          <div key={label} className="card p-5 text-center">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-xl md:text-2xl font-bold text-cine-gold truncate">{value}</div>
            <div className="mt-1 text-[11px] uppercase tracking-widest text-white/40">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h3 className="label mb-3">Top movies</h3>
          {(data.topMovies || []).length === 0 ? (
            <p className="text-white/40 text-sm">No data yet.</p>
          ) : (
            <div className="space-y-3">
              {data.topMovies.map((m, i) => (
                <div key={m.movie_id} className="flex items-center gap-3">
                  <span className="w-6 text-center font-bold text-cine-gold">{i + 1}</span>
                  <div className="flex-1">
                    <div className="text-sm font-medium text-white truncate">{m.title}</div>
                    <div className="h-2 rounded-full bg-midnight-800 overflow-hidden">
                      <div className="h-full rounded-full bg-cine-gold"
                        style={{ width: `${Math.min((Number(m.bookings) / (Number((data.topMovies[0] || {}).bookings) || 1)) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-xs text-white/40">{m.bookings} bookings</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6">
          <h3 className="label mb-3">City distribution</h3>
          {(data.cityDistribution || []).length === 0 ? (
            <p className="text-white/40 text-sm">No data yet.</p>
          ) : (
            <div className="space-y-3">
              {data.cityDistribution.map((c) => (
                <div key={c.city} className="flex items-center gap-3">
                  <span className="w-20 text-sm text-white/60">{c.city}</span>
                  <div className="flex-1 h-2 rounded-full bg-midnight-800 overflow-hidden">
                    <div className="h-full rounded-full bg-cine-silver"
                      style={{ width: `${Math.min((Number(c.bookings) / (Number((data.cityDistribution[0] || {}).bookings) || 1)) * 100, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-white/40">{c.bookings} bookings</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card p-6 text-center">
        <p className="text-white/50 mb-4">Want detailed analytics?</p>
        <Link to="/admin/reports" className="btn-ghost">Open reports →</Link>
      </div>
    </div>
  );
}