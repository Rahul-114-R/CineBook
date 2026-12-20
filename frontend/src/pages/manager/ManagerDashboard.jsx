import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';

export default function ManagerDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/manager/dashboard').then(({ data }) => setData(data.data)).catch(() => {});
  }, []);

  if (!data) return <LoadingScreen />;

  const k = data.kpis || {};

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          ['🖥️', k.screen_count ?? 0, 'Screens'],
          ['📅', k.upcoming_shows ?? 0, 'Upcoming shows'],
          ['🎟️', k.total_bookings ?? 0, 'Total bookings'],
          ['💰', `₹${Number(k.total_revenue ?? 0).toLocaleString()}`, 'Total revenue'],
        ].map(([icon, value, label]) => (
          <div key={label} className="card p-5 text-center">
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-xl md:text-2xl font-bold text-cine-gold truncate">{value}</div>
            <div className="mt-1 text-[11px] uppercase tracking-widest text-white/40">{label}</div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h3 className="label mb-4">Upcoming shows</h3>
        {(data.upcomingShows || []).length === 0 ? (
          <p className="text-white/40 text-sm">No upcoming shows scheduled.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/40">
                  <th className="p-3">Movie</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Screen</th>
                  <th className="p-3">Occupancy</th>
                </tr>
              </thead>
              <tbody>
                {data.upcomingShows.map((s) => {
                  const pct = s.total_seats ? Math.round((s.booked_seats / s.total_seats) * 100) : 0;
                  return (
                    <tr key={s.show_id} className="border-b border-white/5">
                      <td className="p-3">
                        <Link to={`/manager/bookings?showId=${s.show_id}`} className="font-medium text-white hover:text-cine-gold">
                          {s.movie_title}
                        </Link>
                      </td>
                      <td className="p-3">{s.show_date}</td>
                      <td className="p-3">{s.start_time?.slice(0, 5)}</td>
                      <td className="p-3">{s.screen_name}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 rounded-full bg-midnight-800 overflow-hidden">
                            <div className={`h-full rounded-full ${pct >= 80 ? 'bg-cine-red' : pct >= 50 ? 'bg-cine-gold' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-white/50">{s.booked_seats}/{s.total_seats}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}