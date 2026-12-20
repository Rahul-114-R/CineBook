import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useToast } from '../../components/Toast';

export default function BookingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [showDates, setShowDates] = useState([]);

  useEffect(() => {
    setError(null);
    api
      .get(`/bookings/${id}`)
      .then(({ data }) => {
        setData(data.data);
        api.get('/shows/date-options').then(({ data: d }) => setShowDates(d.data.days || []));
      })
      .catch((e) => setError(e.message));
  }, [id]);

  const cancel = async (reason) => {
    if (!window.confirm('Cancel this booking? A refund will be initiated.')) return;
    try {
      await api.post(`/bookings/${id}/cancel`, { reason: reason || 'User requested cancellation' });
      toast.success('Booking cancelled, refund initiated');
      const fresh = await api.get(`/bookings/${id}`);
      setData(fresh.data.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (error) return <p className="text-center py-20 text-white/50">{error}</p>;
  if (!data) return <LoadingScreen />;

  const b = data.booking;
  const cancellable =
    (b.status === 'CONFIRMED' || b.status === 'PENDING') &&
    !showDates.some((d) => d.date < b.show_date);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <button onClick={() => navigate(-1)} className="btn-ghost !py-2 mb-6">
        ← Back
      </button>

      <div className="card p-6 mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">{b.movie_title}</h1>
            <p className="text-white/50">{b.theatre_name}, {b.city}</p>
            <p className="text-sm text-white/50">
              {b.screen_name} · {b.show_date} · {b.start_time?.slice(0, 5)} hrs
            </p>
          </div>
          <div className="text-right">
            <span className={`chip ${statusColor(b.status)}`}>{b.status}</span>
            <p className="text-xs text-white/40 mt-1">Booking · {b.booking_code}</p>
            <p className="text-xs text-white/40">{new Date(b.created_at).toLocaleString()}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {(data.seats || []).map((s) => (
            <span key={s.seat_id} className="chip bg-cine-gold/15 text-cine-gold">
              {s.row_code}
              {s.seat_number} · ₹{s.seat_price}
            </span>
          ))}
        </div>
      </div>

      {/* Payment / food */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h3 className="label mb-3">Payment</h3>
          {data.payment ? (
            <div className="space-y-2 text-sm text-white/60">
              <p>Method: <span className="text-white">{data.payment.payment_method}</span></p>
              <p>Status: <span className={`chip ${data.payment.status === 'SUCCESS' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-cine-red/15 text-cine-red'}`}>{data.payment.status}</span></p>
              <p>Transaction: <span className="text-white/80">{data.payment.transaction_id}</span></p>
              <p>Amount: <span className="text-cine-gold font-bold">₹{data.payment.amount}</span></p>
            </div>
          ) : (
            <p className="text-white/40">No payment recorded.</p>
          )}
        </div>

        <div className="card p-6">
          <h3 className="label mb-3">Food order</h3>
          {(!data.food || data.food.length === 0) ? (
            <p className="text-white/40">No snacks ordered.</p>
          ) : (
            <ul className="space-y-2 text-sm text-white/60">
              {data.food.map((f, i) => (
                <li key={i} className="flex justify-between">
                  <span>{f.name} × {f.quantity}</span>
                  <span className="text-white">₹{f.price}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Totals */}
      <div className="card p-6 mt-6">
        <h3 className="label mb-3">Bill summary</h3>
        <div className="grid gap-3 sm:grid-cols-3 text-center">
          <div className="rounded-xl bg-midnight-800 p-3">
            <div className="text-xs text-white/40">Subtotal</div>
            <div className="font-bold text-white">₹{b.ticket_subtotal}</div>
          </div>
          <div className="rounded-xl bg-midnight-800 p-3">
            <div className="text-xs text-white/40">Taxes & fees</div>
            <div className="font-bold text-white">₹{(Number(b.tax_amount) + Number(b.convenience_fee || 0)).toFixed(2)}</div>
          </div>
          <div className="rounded-xl bg-midnight-800 p-3">
            <div className="text-xs text-white/40">Total paid</div>
            <div className="font-bold text-cine-gold">₹{b.total_amount}</div>
          </div>
        </div>
        {cancellable && (
          <button
            onClick={() => cancel()}
            className="btn-danger mt-5 w-full"
          >
            Cancel booking & request refund
          </button>
        )}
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