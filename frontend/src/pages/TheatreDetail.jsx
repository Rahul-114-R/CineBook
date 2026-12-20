import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import ErrorState from '../components/ErrorState';

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function TheatreDetail() {
  const { id } = useParams();
  const [theatre, setTheatre] = useState(null);
  const [error, setError] = useState(null);
  const [date, setDate] = useState(today());
  const [shows, setShows] = useState([]);
  const [movieFilter, setMovieFilter] = useState('');

  const loadTheatre = () => {
    setError(null);
    api
      .get(`/theatres/${id}`)
      .then(({ data }) => setTheatre(data.data.theatre))
      .catch((e) => setError(e.message));
  };

  useEffect(loadTheatre, [id]);

  useEffect(() => {
    if (!theatre) return;
    api
      .get(`/theatres/${id}/shows`, { params: { date } })
      .then(({ data }) => setShows(data.data.shows || []))
      .catch(() => setShows([]));
  }, [id, date, theatre]);

  // next 7 days
  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d.toISOString().slice(0, 10);
  });

  const filtered = movieFilter ? shows.filter((s) => s.movie_id === Number(movieFilter)) : shows;
  const movieOptions = [...new Map(shows.map((s) => [s.movie_id, s])).values()];

  if (error) return <ErrorState title="Error" message={error} retry={loadTheatre} />;
  if (!theatre) return <LoadingScreen />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="card p-6 mb-6">
        <div className="flex flex-wrap items-start gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-cine-gold/15 text-3xl">
            🏢
          </div>
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold text-white">{theatre.name}</h1>
            <p className="text-sm text-white/50">
              {theatre.address}, {theatre.city} - {theatre.pincode}
            </p>
            {(theatre.amenities || []).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {(theatre.amenities || []).map((a) => (
                  <span key={a} className="chip bg-midnight-800 text-xs">
                    {a}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="text-right">
            <span className="chip bg-white/5 text-white/60">
              {theatre.screens_count} screens
            </span>
          </div>
        </div>
      </div>

      {/* Date selector */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
        {dates.map((d) => {
          const active = d === date;
          const label = new Date(d).toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
          });
          return (
            <button
              key={d}
              onClick={() => setDate(d)}
              className={`min-w-[72px] rounded-xl px-3 py-2 text-center text-xs transition border ${
                active
                  ? 'bg-cine-gold text-midnight-950 font-bold border-cine-gold'
                  : 'bg-midnight-800 text-white/60 border-white/10 hover:text-white'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Movie filter */}
      {movieOptions.length > 1 && (
        <select value={movieFilter} onChange={(e) => setMovieFilter(e.target.value)} className="input mb-6 max-w-xs">
          <option value="">All movies</option>
          {movieOptions.map((m) => (
            <option key={m.movie_id} value={m.movie_id}>
              {m.movie_title}
            </option>
          ))}
        </select>
      )}

      {/* Shows */}
      <div className="space-y-6">
        {filtered.length === 0 ? (
          <p className="text-white/40">No shows on this date.</p>
        ) : (
          [...new Map(filtered.map((s) => [s.movie_id, s])).keys()].map((movieId) => {
            const movieShows = filtered.filter((s) => s.movie_id === movieId);
            const first = movieShows[0];
            return (
              <div key={movieId} className="card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div>
                    <h3 className="font-display font-bold text-white">{first.movie_title}</h3>
                    <p className="text-xs text-white/40">
                      {first.language} · {first.certification}
                    </p>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {movieShows.map((s) => (
                    <Link
                      key={s.show_id}
                      to={`/book/seats/${s.show_id}`}
                      className="rounded-xl border border-white/10 bg-midnight-800 p-4 hover:border-cine-gold/50 transition group"
                    >
                      <div className="text-xl font-bold text-white">
                        {s.start_time?.slice(0, 5)}
                        <span className="text-xs font-normal text-white/40"> hrs</span>
                      </div>
                      <div className="text-xs text-white/40 mt-1">{s.screen_name}</div>
                      <div className="mt-2 text-xs text-cine-gold">
                        from ₹{s.min_price} <span className="text-white/30">· 3D Seats</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}