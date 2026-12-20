import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';

export default function ManagerBookings() {
  const [params] = useSearchParams();
  const [bookings, setBookings] = useState(null);
  const [status, setStatus] = useState('');
  const showId = params.get('showId') || '';

  useEffect(() => {
    setBookings(null);
    api
      .get('/manager/bookings', { params: { status: status || undefined } })
      .then(({ data }) => setBookings(data.data.bookings || []))
      .catch(() => setBookings([]));
  }, [status]);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h2 className="section-title text-xl">Bookings</h2>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input max-w-[180px] ml-auto">
          <option value="">All statuses</option>
          <option>PENDING</option>
          <option>CONFIRMED</option>
          <option>COMPLETED</option>
          <option>CANCELLED</option>
        </select>
      </div>

      {showId && (
        <p className="mb-4 text-sm text-white/50">Filtered from show link — showing all bookings for now.</p>
      )}

      {!bookings ? (
        <LoadingScreen />
      ) : bookings.length === 0 ? (
        <p className="text-white/40">No bookings found.</p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs uppercase tracking-wider text-white/40">
                <th className="p-3">Booking</th>
                <th className="p-3">Movie</th>
                <th className="p-3">Show</th>
                <th className="p-3">Customer</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.booking_id} className="border-b border-white/5">
                  <td className="p-3">
                    <div className="text-white">{b.booking_code}</div>
                    <div className="text-xs text-white/40">{new Date(b.created_at).toLocaleString()}</div>
                  </td>
                  <td className="p-3 text-white">{b.movie_title}</td>
                  <td className="p-3 text-white/60">{b.show_date} · {b.start_time?.slice(0, 5)}</td>
                  <td className="p-3">
                    <div className="text-white/80">{b.user_name}</div>
                    <div className="text-xs text-white/40">{b.user_email}</div>
                  </td>
                  <td className="p-3 text-cine-gold font-semibold">₹{b.total_amount}</td>
                  <td className="p-3">
                    <span className={`chip ${
                      b.status === 'CONFIRMED' || b.status === 'COMPLETED'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : b.status === 'CANCELLED'
                        ? 'bg-cine-red/15 text-cine-red'
                        : 'bg-yellow-500/15 text-yellow-400'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}