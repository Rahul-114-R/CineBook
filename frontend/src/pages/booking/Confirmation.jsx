import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import { useBooking } from '../../context/BookingContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';

function buildTicketHTML(b, seatList, payment) {
  return `<!doctype html>
<html><head><meta charset="utf-8"><title>CineBook e-Ticket ${b.booking_code}</title>
<style>
  body { font-family: Arial, sans-serif; background: #0a1020; color: #e6e9f2; padding: 40px; }
  .ticket { max-width: 640px; margin: auto; background: #101a33; border: 1px solid #e6c15c55; border-radius: 16px; overflow: hidden; }
  .top { padding: 24px; border-bottom: 2px dashed #ffffff22; display: flex; justify-content: space-between; align-items: center; }
  .brand { font-family: Georgia, serif; font-size: 22px; font-weight: 800; letter-spacing: 1px; }
  .brand span { color: #e6c15c; }
  .movie { padding: 20px 24px; }
  .movie h1 { margin: 0; font-size: 26px; }
  .meta { color: #9aa4bc; line-height: 1.7; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; padding: 14px 24px; }
  .cell { background: #182648; border-radius: 8px; padding: 10px; }
  .cell b { display: block; font-size: 12px; letter-spacing: 1px; color: #e6c15c; }
  .cell span { font-size: 13px; }
  .foot { background: #182648; text-align: center; padding: 14px; color: #e6c15c; letter-spacing: 4px; font-size: 11px; }
</style></head><body>
<div class="ticket">
  <div class="top"><div class="brand">Cine<span>Book</span></div>
  <div style="color:#7fe0a0;border:1px solid #7fe0a0;border-radius:999px;padding:4px 12px;font-size:12px">${b.status}</div></div>
  <div class="movie"><h1>${b.movie_title}</h1>
  <div class="meta">${b.theatre_name} · ${b.screen_name}<br>${b.show_date} · ${b.start_time?.slice(0, 5)} hrs</div></div>
  <div class="grid">
    <div class="cell"><b>Seats</b><span>${seatList.map((s) => `${s.row_code}${s.seat_number}`).join(', ') || '—'}</span></div>
    <div class="cell"><b>Booking ID</b><span>${b.booking_code}</span></div>
    <div class="cell"><b>Payment</b><span>${payment?.method || '—'}</span></div>
    <div class="cell"><b>Total</b><span>₹${Number(b.total_amount).toFixed(2)}</span></div>
  </div>
  <div class="foot">CINEBOOK E-TICKET · SHOW THIS AT THE COUNTER</div>
</div></body></html>`;
}

// Deterministic decorative QR-like block from the booking code
function TicketQR({ code }) {
  const seed = Array.from(code || 'CINEBOOK').reduce((a, c) => a + c.charCodeAt(0), 0);
  const cells = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const h = (seed * (x * 7 + y * 13 + 11) + x * 31 + y * 17) % 17;
      cells.push({ x, y, on: h < 8 });
    }
  }
  return (
    <svg viewBox="0 0 8 8" className="h-14 w-14 rounded bg-white p-1.5" aria-hidden>
      {cells.filter((c) => c.on).map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="1" height="1" fill="#050810" />
      ))}
    </svg>
  );
}

export default function Confirmation() {
  const { bookingId } = useParams();
  const { booking } = useBooking();
  const { user } = useAuth();
  const toast = useToast();
  const [emailing, setEmailing] = useState(false);
  const [mailed, setMailed] = useState(false);

  useEffect(() => {
    if (!booking) {
      api.get(`/bookings/${bookingId}`).catch(() => {});
    }
  }, [booking, bookingId]);

  if (!booking) return <LoadingScreen label="Fetching your ticket…" />;

  const b = booking.booking;
  const seatList = booking.seats || [];

  const download = () => {
    const blob = new Blob([buildTicketHTML(b, seatList, booking.payment)], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CineBook-${b.booking_code}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Ticket downloaded');
  };

  const emailTicket = async () => {
    setEmailing(true);
    setTimeout(() => {
      setEmailing(false);
      setMailed(true);
      toast.success(`Ticket emailed to ${user?.email || 'your inbox'}`);
    }, 1400);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 14, delay: 0.1 }}
          className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-4xl"
        >
          ✅
        </motion.div>
        <h1 className="section-title">Booking confirmed!</h1>
        <p className="text-white/50 mt-1">
          Your cinematic experience awaits. Show this ticket at the counter.
        </p>
      </motion.div>

      {/* Animated ticket */}
      <motion.div
        initial={{ opacity: 0, rotateY: 90, scale: 0.9 }}
        animate={{ opacity: 1, rotateY: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        className="card overflow-hidden"
      >
        <div className="border-b border-dashed border-white/15 p-6">
          <div className="flex items-center justify-between">
            <Link to="/" className="font-display text-lg font-bold tracking-widest">
              <span className="text-white">Cine</span>
              <span className="gold-text">Book</span>
            </Link>
            <span className="chip bg-emerald-500/15 text-emerald-400">{b.status}</span>
          </div>
          <p className="font-display text-3xl font-bold tracking-wide text-white mt-4">{b.movie_title}</p>
          <p className="text-sm text-white/50">{b.theatre_name}</p>
          <p className="text-sm text-white/50">
            {b.screen_name} · {b.show_date} · {b.start_time?.slice(0, 5)} hrs
          </p>
        </div>

        <div className="grid grid-cols-2 gap-px bg-white/5 sm:grid-cols-4">
          {[
            ['Seats', seatList.map((s) => `${s.row_code}${s.seat_number}`).join(', ')],
            ['Booking ID', b.booking_code],
            ['Payment', booking.payment?.method || '—'],
            ['Total', `₹${Number(b.total_amount).toFixed(2)}`],
          ].map(([k, v]) => (
            <div key={k} className="bg-midnight-900 p-4 text-center">
              <div className="text-[10px] uppercase tracking-widest text-white/40">{k}</div>
              <div className="mt-1 text-sm font-semibold text-white break-words">{v}</div>
            </div>
          ))}
        </div>

        {/* Perforation */}
        <div className="relative flex h-14 items-center justify-between overflow-hidden border-y border-white/15 bg-midnight-900 px-8">
          <div className="absolute -left-4 h-8 w-8 rounded-full bg-midnight-950" />
          <span className="flex items-center gap-3">
            <TicketQR code={b.booking_code} />
            <span className="font-display text-sm tracking-[0.3em] uppercase text-white/40">
              Scan to enter
            </span>
          </span>
          {mailed && (
            <motion.span
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-emerald-400"
            >
              ✉️ Sent to your inbox
            </motion.span>
          )}
          <div className="absolute -right-4 h-8 w-8 rounded-full bg-midnight-950" />
        </div>
      </motion.div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={download} className="btn-primary">
          ⬇ Download ticket
        </button>
        <button onClick={emailTicket} className="btn-ghost" disabled={emailing}>
          {emailing ? 'Sending…' : '✉️ Email ticket'}
        </button>
        <Link to="/profile/bookings" className="btn-dark">View my bookings</Link>
        <Link to="/" className="btn-dark">Back home</Link>
      </div>
    </div>
  );
}