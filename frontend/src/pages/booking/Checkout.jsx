import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { useCart } from '../../components/Cart/CartContext';
import { useToast } from '../../components/Toast';

const METHODS = [
  { key: 'UPI', icon: '📱', label: 'UPI' },
  { key: 'CREDIT_CARD', icon: '💳', label: 'Credit Card' },
  { key: 'DEBIT_CARD', icon: '🏦', label: 'Debit Card' },
  { key: 'NET_BANKING', icon: '🖥️', label: 'Net Banking' },
];

export default function Checkout() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user, initialized } = useAuth();
  const { seats, setBooking, coupon, setCoupon } = useBooking();
  const { items, subtotal: foodSubtotal, clear } = useCart();

  const [show, setShow] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [couponDetail, setCouponDetail] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [discount, setDiscount] = useState(0);

  useEffect(() => {
    if (initialized && !user) toast.error('Please sign in to continue booking');
    api.get(`/shows/${showId}`).then(({ data }) => setShow(data.data.show)).catch(() => {});
  }, [showId, initialized]);

  const ticketSubtotal = seats.reduce((s, x) => s + Number(x.price), 0);
  const convenienceFee = 25 * seats.length;

  const validateCoupon = async () => {
    try {
      const { data } = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        ticket_subtotal: ticketSubtotal,
        food_subtotal: foodSubtotal,
      });
      const d = Math.round(Number(data.data.discount || 0) * 100) / 100;
      setCouponDetail(data.data.coupon);
      setCoupon({ ...data.data.coupon, discountAmount: d });
      setDiscount(d);
      toast.success(`Coupon ${couponInput.trim()} applied!`);
    } catch (err) {
      setCouponDetail(null);
      setCoupon(null);
      setDiscount(0);
      toast.error(err.message);
    }
  };

  const tax = Math.round((ticketSubtotal + foodSubtotal + convenienceFee - discount) * 0.18 * 100) / 100;
  const total = Math.round((ticketSubtotal + foodSubtotal + convenienceFee + tax - discount) * 100) / 100;

  const submit = async () => {
    if (seats.length === 0) {
      toast.error('No seats selected');
      navigate(`/book/seats/${showId}`);
      return;
    }
    setProcessing(true);
    try {
      const { data } = await api.post('/bookings', {
        show_id: Number(showId),
        seat_ids: seats.map((s) => s.seat_id),
        food_items: items.map((i) => ({ id: i.food_item_id, quantity: i.qty })),
        coupon_code: couponDetail?.code || null,
        payment_method: paymentMethod,
      });
      setBooking(data.data);
      clear();
      navigate(`/book/confirmation/${data.data.booking.booking_id}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  if (initialized && !user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-white/50 mb-4">You need to sign in before booking.</p>
        <Link to="/login" className="btn-primary">Go to sign in</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="section-title mb-6">Checkout</h1>

      {!show ? (
        <LoadingScreen />
      ) : (
        <div className="grid gap-6 lg:grid-cols-5">
          {/* Left column: summary + coupon + payment */}
          <div className="lg:col-span-3 space-y-5">
            {/* Booking summary */}
            <div className="card p-6">
              <h3 className="label">Your booking</h3>
              <p className="font-semibold text-white">{show.movie_title}</p>
              <p className="text-sm text-white/50">
                {show.theatre_name} · {show.screen_name}
              </p>
              <p className="text-sm text-white/50">
                {show.show_date} · {show.start_time?.slice(0, 5)} hrs
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {seats.map((s) => (
                  <span key={s.seat_id} className="chip bg-cine-gold/15 text-cine-gold">
                    {s.row_code}
                    {s.seat_number}
                  </span>
                ))}
                {seats.length === 0 && (
                  <span className="chip bg-cine-red/15 text-cine-red">No seats selected</span>
                )}
              </div>
              {items.length > 0 && (
                <div className="mt-3 text-sm text-white/60">
                  🍿 {items.map((i) => `${i.name} ×${i.qty}`).join(', ')}
                </div>
              )}
            </div>

            {/* Coupon */}
            <div className="card p-6">
              <h3 className="label">Apply coupon</h3>
              <div className="flex gap-2">
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="e.g. FLAT100, SAVE20"
                  className="input"
                />
                <button onClick={validateCoupon} className="btn-ghost shrink-0" disabled={!couponInput.trim()}>
                  Apply
                </button>
              </div>
              {couponDetail && (
                <p className="mt-2 text-xs text-emerald-400">
                  ✓ {couponDetail.code} — {couponDetail.discount_type === 'PERCENTAGE' ? `${couponDetail.discount_value}% off` : `₹${couponDetail.discount_value} off`}
                </p>
              )}
            </div>

            {/* Payment method */}
            <div className="card p-6">
              <h3 className="label">Payment method</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {METHODS.map((m) => (
                  <button
                    key={m.key}
                    onClick={() => setPaymentMethod(m.key)}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                      paymentMethod === m.key
                        ? 'border-cine-gold/60 bg-cine-gold/10 text-white'
                        : 'border-white/10 bg-midnight-800 text-white/60 hover:text-white'
                    }`}
                  >
                    <span className="text-xl">{m.icon}</span>
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-white/40">
                This is a demo — payment is simulated instantly.
              </p>
            </div>
          </div>

          {/* Right column: price breakdown */}
          <div className="lg:col-span-2">
            <div className="card sticky top-20 p-6">
              <h3 className="label">Price summary</h3>
              <div className="space-y-2 text-sm">
                <Row label={`Tickets (${seats.length})`} value={`₹${ticketSubtotal.toFixed(2)}`} />
                <Row label="Convenience fee" value={`₹${convenienceFee.toFixed(2)}`} />
                {foodSubtotal > 0 && <Row label="Snacks" value={`₹${foodSubtotal.toFixed(2)}`} />}
                {discount > 0 && (
                  <Row label={`Coupon ${couponDetail?.code || ''}`} value={`−₹${discount.toFixed(2)}`} accent />
                )}
                <Row label="GST (18%)" value={`₹${tax.toFixed(2)}`} />
                <div className="border-t border-white/10 pt-3 flex items-center justify-between">
                  <span className="font-semibold text-white">Total</span>
                  <span className="text-2xl font-bold text-cine-gold">₹{total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={submit}
                className="btn-primary mt-5 w-full !py-3"
                disabled={processing || seats.length === 0}
              >
                {processing ? 'Processing payment…' : `Pay ₹${total.toFixed(2)} & confirm`}
              </button>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <Link to={`/book/food/${showId}`} className="btn-ghost w-full !py-2">
                  ← Food
                </Link>
                <Link to={`/book/seats/${showId}`} className="btn-ghost w-full !py-2">
                  Seats
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  function Row({ label, value, accent }) {
    return (
      <div className="flex items-center justify-between">
        <span className="text-white/50">{label}</span>
        <span className={`font-medium ${accent ? 'text-emerald-400' : 'text-white'}`}>{value}</span>
      </div>
    );
  }
}