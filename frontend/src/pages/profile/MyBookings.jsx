import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);
  const [status, setStatus] = useState('ALL');

  useEffect(() => {
    setBookings(null);
    api
      .get('/bookings/mine', { params: { status } })
      .then(({ data }) => setBookings(data.data.bookings || []))
      .catch(() => setBookings([]));
  }, [status]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="section-title mb-6">My Bookings</h1>

      <div className="mb-6 inline-flex rounded-xl border border-white/10 bg-midnight-900 p-1">
        {['ALL', 'CONFIRMED', 'PENDING', 'CANCELLED', 'COMPLETED'].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              status === s ? 'bg-cine-gold text-midnight-950' : 'text-white/60 hover:text-white'
            }`}
          >
            {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {!bookings ? (
        <LoadingScreen />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings" message="When you book, your tickets appear here." action={<Link to="/movies" className="btn-primary">Browse movies</Link>} />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <Link
              key={b.booking_id}
              to={`/profile/bookings/${b.booking_id}`}
              className="card p-5 flex flex-wrap items-center gap-4 hover:border-cine-gold/30 transition group"
            >
              <img
                src={b.poster_url}
                alt=""
                className="h-24 w-16 rounded-lg object-cover"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
              <div className="flex-1 min-w-[200px]">
                <h3 className="font-display font-bold text-white group-hover:text-cine-gold">
                  {b.movie_title}
                </h3>
                <p className="text-sm text-white/50">
                  {b.theatre_name}, {b.city}
                </p>
                <p className="text-xs text-white/40">
                  {b.show_date} · {b.start_time?.slice(0, 5)} hrs · {b.screen_name} · {b.seat_count} seat{b.seat_count === 1 ? '' : 's'}
                </p>
              </div>
              <div className="text-right">
                <span className={`chip ${statusColor(b.status)}`}>{b.status}</span>
                <div className="text-lg font-bold text-white mt-1">₹{b.total_amount}</div>
                <div className="text-[11px] text-white/30">{b.booking_code}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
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