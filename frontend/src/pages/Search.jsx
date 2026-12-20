import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import LoadingScreen from '../components/LoadingScreen';
import EmptyState from '../components/EmptyState';

export default function Search() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [type, setType] = useState('movies');
  const [results, setResults] = useState(null);

  useEffect(() => {
    if (!q.trim()) {
      setResults({ items: [], total: 0 });
      return;
    }
    setResults(null);
    const search = q.trim();

    if (type === 'movies') {
      api
        .get('/movies', { params: { status: 'ALL', search } })
        .then(({ data }) => {
          const { movies, total, filters } = data.data;
          setResults({ items: movies, total, filterHints: filters });
        })
        .catch(() => setResults({ items: [], total: 0 }));
    } else {
      api
        .get('/theatres', { params: { search } })
        .then(({ data }) => setResults({ items: data.data.theatres, total: data.data.theatres.length }))
        .catch(() => setResults({ items: [], total: 0 }));
    }
  }, [q, type]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="section-title mb-6">Search</h1>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Type to search…"
          className="input sm:col-span-2"
        />
        <div className="inline-flex rounded-xl border border-white/10 bg-midnight-900 p-1">
          {['movies', 'theatres'].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 px-4 py-2 rounded-lg text-sm font-semibold capitalize transition ${
                type === t ? 'bg-cine-gold text-midnight-950' : 'text-white/60 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {!results ? (
        <LoadingScreen />
      ) : results.items.length === 0 ? (
        <EmptyState title="No results" message={`Nothing matched “${q}”. Try a different term.`} />
      ) : type === 'movies' ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {results.items.map((m) => (
            <MovieCard key={m.movie_id} movie={m} />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {results.items.map((t) => (
            <Link
              key={t.theatre_id}
              to={`/theatres/${t.theatre_id}`}
              className="card p-4 flex items-center gap-3 hover:border-cine-gold/30 transition"
            >
              <span className="text-2xl">🏢</span>
              <div>
                <div className="font-semibold text-white">{t.name}</div>
                <div className="text-sm text-white/40">
                  {t.city} · {t.screens_count} screens
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}