import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import CinemaHall3D from '../../components/CinemaHall3D';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorState from '../../components/ErrorState';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/Toast';
import { useBooking } from '../../context/BookingContext';

export default function SelectSeats() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { setShow, setMovie, setTheatre, setSeats } = useBooking();

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [myLockIds, setMyLockIds] = useState(new Set());
  const [lockHeld, setLockHeld] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(null);
  const [locking, setLocking] = useState(false);
  const lockCleanupRef = useRef(null);

  const LOCK_MINUTES = 8;

  const load = () => {
    setError(null);
    api
      .get(`/shows/${showId}/availability`)
      .then(({ data }) => {
        setData(data.data);
        setMyLockIds(new Set(data.data.myLocks || []));
      })
      .catch((e) => setError(e.message));
  };

  useEffect(() => load(), [showId]);

  // countdown for the active hold
  useEffect(() => {
    if (!lockHeld) return;
    const timer = setInterval(() => {
      setLockSeconds((s) => (s <= 0 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [lockHeld]);

  useEffect(() => {
    return () => {
      if (lockCleanupRef.current && !lockCleanupRef.current.done) {
        // user left before booking: release our locks
        api.delete('/seat-locks', { data: { show_id: Number(showId) } }).catch(() => {});
      }
    };
  }, [showId]);

  const seats = useMemo(() => data?.seats || [], [data]);

  const categoryNames = useMemo(() => {
    const map = new Map();
    seats.forEach((s) => map.set(s.category_id, s.category_name));
    return map;
  }, [seats]);

  const toggleSeat = (seatId) => {
    const seat = seats.find((s) => s.seat_id === seatId);
    if (!seat) return;
    const isOwnLock = myLockIds.has(seatId);
    const canSelect = seat.status === 'available' || isOwnLock;
    if (!canSelect) return;

    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(seatId)) next.delete(seatId);
      else {
        if (next.size >= 12) {
          toast.error('Maximum 12 seats per booking');
          return prev;
        }
        next.add(seatId);
      }
      return next;
    });
  };

  const modelSeats = useMemo(() => {
    return seats.map((s, i) => {
      const isOwnLock = myLockIds.has(s.seat_id);
      const state =
        selectedIds.has(s.seat_id)
          ? 'selected'
          : isOwnLock
          ? 'available'
          : s.status;
      return {
        seatId: s.seat_id,
        label: `${s.row_code}${s.seat_number}`,
        row: s.row_code,
        number: s.seat_number,
        categoryName: s.category_name,
        price: Number(s.price),
        state,
        position: seatPosition(i, s.row_code),
      };
    });
  }, [seats, selectedIds, myLockIds]);

  const total = useMemo(
    () => [...selectedIds].reduce((sum, id) => {
      const s = seats.find((x) => x.seat_id === id);
      return sum + Number(s?.price || 0);
    }, 0),
    [selectedIds, seats]
  );

  const lockAndContinue = async () => {
    if (selectedIds.size === 0) {
      toast.error('Select at least one seat');
      return;
    }
    setLocking(true);
    try {
      const { data: lockRes } = await api.post('/seat-locks', {
        show_id: Number(showId),
        seat_ids: [...selectedIds],
      });
      if (lockRes.data.acquired < selectedIds.size) {
        toast.warn(
          `${selectedIds.size - lockRes.data.acquired} seat(s) were just taken by someone else.`
        );
      }
      // refresh to reflect the new locks
      const fresh = await api.get(`/shows/${showId}/availability`);
      if (fresh.data.data.myLocks) setMyLockIds(new Set(fresh.data.data.myLocks));

      setShow({ ...data.show, selectedSeats: seats.filter((s) => selectedIds.has(s.seat_id)) });
      setMovie(data.show);
      setSeats(seats.filter((s) => selectedIds.has(s.seat_id)));

      lockCleanupRef.current = { done: true };
      setLockHeld(true);
      setLockSeconds(LOCK_MINUTES * 60);
      toast.success(`Seats locked for ${LOCK_MINUTES} minutes. `);
      navigate(`/book/food/${showId}`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLocking(false);
    }
  };

  const releaseAndGoBack = async () => {
    if (lockHeld) {
      await api.delete('/seat-locks', { data: { show_id: Number(showId) } }).catch(() => {});
    }
    navigate(-1);
  };

  if (error) return <ErrorState title="Error" message={error} retry={load} />;
  if (!data) return <LoadingScreen />;

  const selectedSeatObjs = seats.filter((s) => selectedIds.has(s.seat_id));
  const bookable = data.show?.release_status !== 'COMING_SOON';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="section-title">Select Seats</h1>
          <p className="text-sm text-white/50 mt-1">
            {data.show?.movie_title} · {data.show?.theatre_name} · {data.show?.screen_name}
          </p>
          <p className="text-xs text-white/40">
            {data.show?.show_date} · {data.show?.start_time?.slice(0, 5)} hrs
          </p>
        </div>

        {lockHeld && (
          <div className="rounded-xl border border-cine-gold/40 bg-cine-gold/10 px-4 py-2 text-sm text-cine-gold animate-pulse">
            ⏳ Seats held for {Math.floor(lockSeconds / 60)}:{String(lockSeconds % 60).padStart(2, '0')}
          </div>
        )}
      </div>

      {/* 3D Hall */}
      <CinemaHall3D seats={modelSeats} onToggle={toggleSeat} />

      {/* Legend */}
      <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-white/50">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#2e4470]" /> Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#e6c15c]" /> Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#5b2a2d]" /> Locked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-[#3a3f4d]" /> Booked
        </span>
        <span className="ml-auto hidden sm:block">Screen at the far end →</span>
      </div>

      {/* Price by category */}
      {seats.length > 0 && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[...new Set(seats.map((s) => s.category_id))].map((cid) => (
            <div key={cid} className="rounded-xl border border-white/5 bg-midnight-900/60 px-4 py-3 text-sm">
              <span className="text-white/50">{categoryNames.get(cid)}:</span>{' '}
              <span className="font-semibold text-cine-gold">
                ₹{seats.find((s) => s.category_id === cid)?.price}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Summary bar */}
      <div className="sticky bottom-4 mt-6 rounded-2xl border border-white/10 bg-midnight-900/90 p-4 backdrop-blur-lg shadow-deep">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip bg-cine-gold/15 text-cine-gold">
              {selectedIds.size} seat{selectedIds.size === 1 ? '' : 's'}
            </span>
            {selectedSeatObjs.slice(0, 5).map((s) => (
              <button
                key={s.seat_id}
                onClick={() => toggleSeat(s.seat_id)}
                className="chip bg-midnight-800 text-white/70 hover:bg-cine-red/20"
                title={`₹${s.price} · ${s.category_name}`}
              >
                {s.row_code}
                {s.seat_number} ₹{s.price}
              </button>
            ))}
            {selectedSeatObjs.length > 5 && (
              <span className="chip bg-midnight-800 text-white/50">
                +{selectedSeatObjs.length - 5} more
              </span>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-white/40">Total</div>
              <div className="text-xl font-bold text-cine-gold">₹{total.toFixed(2)}</div>
            </div>
            <button onClick={releaseAndGoBack} className="btn-ghost">
              ← Back
            </button>
            <button
              onClick={lockAndContinue}
              className="btn-primary"
              disabled={locking || !bookable}
            >
              {locking ? 'Holding…' : 'Lock & Continue →'}
            </button>
          </div>
        </div>
      </div>

      {!user && (
        <p className="mt-4 text-center text-xs text-white/40">
          Guest session?{' '}
          <Link to="/login" className="text-cine-gold">
            Sign in
          </Link>{' '}
          to complete your booking.
        </p>
      )}
    </div>
  );
}

// Spread seats into a curved arc in 3D space.
function seatPosition(i, rowCode) {
  const cols = 12;
  const row = Math.floor(i / cols);
  const col = i % cols;
  const x = (col - (cols - 1) / 2) * 0.9;
  const z = -1.9 - row * 0.9 + Math.pow(col - (cols - 1) / 2, 2) * 0.004;
  return { x, y: 0.22, z };
}