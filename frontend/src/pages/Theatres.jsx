import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import EmptyState from '../components/EmptyState';
import { useLocationCtx } from '../context/LocationContext';

export default function Theatres() {
  const { city } = useLocationCtx();
  const [params] = useSearchParams();
  const [theatres, setTheatres] = useState(null);
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState(params.get('city') || city || '');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/theatres/cities').then(({ data }) => setCities(data.data.cities || []));
  }, []);

  useEffect(() => {
    setTheatres(null);
    api
      .get('/theatres', { params: { city: selectedCity || undefined, search: search || undefined } })
      .then(({ data }) => setTheatres(data.data.theatres || []))
      .catch(() => setTheatres([]));
  }, [selectedCity, search]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="section-title mb-6">Theatres</h1>

      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <select value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="input">
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c.city} value={c.city}>
              {c.city}
            </option>
          ))}
        </select>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by theatre name…"
          className="input"
        />
      </div>

      {!theatres ? (
        <LoadingScreen />
      ) : theatres.length === 0 ? (
        <EmptyState title="No theatres found" message="Try another city or clear your search." />
      ) : (
        <div className="space-y-4">
          {theatres.map((t) => (
            <Link
              key={t.theatre_id}
              to={`/theatres/${t.theatre_id}`}
              className="card p-5 flex flex-wrap items-center gap-4 hover:-translate-y-0.5 hover:border-cine-gold/30 transition group"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cine-gold/15 text-2xl">
                🏢
              </div>
              <div className="flex-1 min-w-[200px]">
                <h3 className="font-display font-bold text-white group-hover:text-cine-gold transition">
                  {t.name}
                </h3>
                <p className="text-sm text-white/50">
                  {t.address}{' '}
                  <span className="text-white/30">·</span> {t.city} {t.pincode}
                </p>
              </div>
              <div className="text-right">
                <span className="chip bg-white/5 text-white/60">
                  {t.screens_count} screen{t.screens_count !== 1 ? 's' : ''}
                </span>
                <p className="text-xs text-white/30 mt-1">View shows →</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}