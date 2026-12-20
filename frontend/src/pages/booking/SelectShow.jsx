import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import ErrorState from '../../components/ErrorState';
import { useLocationCtx } from '../../context/LocationContext';

export default function SelectShow() {
  const { id } = useParams();
  const { city } = useLocationCtx();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState(null);
  const [error, setError] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [days, setDays] = useState([]);

  const load = () => {
    setError(null);
    api
      .get(`/movies/${id}`)
      .then(({ data }) => setMovie(data.data.movie))
      .catch((e) => setError(e.message));
  };

  useEffect(load, [id]);

  useEffect(() => {
    api.get('/shows/date-options').then(({ data }) => setDays(data.data.days || []));
  }, []);

  useEffect(() => {
    setShows(null);
    api
      .get('/shows', { params: { movieId: id, date, city: city || undefined } })
      .then(({ data }) => setShows(data.data.shows || []))
      .catch(() => setShows([]));
  }, [id, date, city]);

  // Group shows by theatre
  const byTheatre = useMemo(() => {
    if (!shows) return [];
    const map = new Map();
    shows.forEach((s) => {
      if (!map.has(s.theatre_id)) {
        map.set(s.theatre_id, {
          theatre_id: s.theatre_id,
          theatre_name: s.theatre_name,
          address: s.address,
          city: s.city,
          shows: [],
        });
      }
      map.get(s.theatre_id).shows.push(s);
    });
    return [...map.values()];
  }, [shows]);

  if (error) return <ErrorState title="Error" message={error} retry={load} />;
  if (!movie) return <LoadingScreen />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="section-title mb-2">{movie.title}</h1>
      <p className="text-sm text-white/50 mb-6">
        {movie.language} · {movie.certification} · Book your show & seats
      </p>

      {/* Date strip */}
      {days.length > 0 && (
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {days.map((d) => {
            const active = d.date === date;
            return (
              <button
                key={d.date}
                onClick={() => setDate(d.date)}
                className={`flex min-w-[86px] flex-col items-center rounded-xl px-3 py-2 transition border ${
                  active
                    ? 'bg-cine-gold text-midnight-950 border-cine-gold'
                    : 'bg-midnight-800 border-white/10 text-white/60 hover:text-white'
                }`}
              >
                <span className="text-xs font-bold uppercase">{d.label}</span>
                <span className="text-sm">{d.day}</span>
                <span className="text-[10px] opacity-70">{d.month}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Shows */}
      {!shows ? (
        <LoadingScreen />
      ) : byTheatre.length === 0 ? (
        <div className="card p-10 text-center">
          <div className="text-4xl mb-3">🎟️</div>
          <p className="text-white/50">No shows available for this selection.</p>
          <button onClick={() => navigate(-1)} className="btn-ghost mt-4">Go back</button>
        </div>
      ) : (
        <div className="space-y-4">
          {byTheatre.map((t) => (
            <div key={t.theatre_id} className="card p-5">
              <div className="mb-4">
                <h3 className="font-display font-bold text-white">{t.theatre_name}</h3>
                <p className="text-sm text-white/40">
                  {t.address}, {t.city}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {t.shows.map((s) => (
                  <Link
                    key={s.show_id}
                    to={`/book/seats/${s.show_id}`}
                    className="rounded-xl border border-white/10 bg-midnight-800 p-4 text-center hover:border-cine-gold/50 hover:-translate-y-0.5 transition group"
                  >
                    <div className="text-xl font-bold text-white">
                      {s.start_time?.slice(0, 5)}
                      <span className="text-xs font-normal text-white/40"> hrs</span>
                    </div>
                    <div className="text-xs text-white/40 mt-1">{s.screen_name}</div>
                    <div className="mt-2 text-xs text-cine-gold">
                      from ₹{s.min_price}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}