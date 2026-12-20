import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import Reveal from '../components/Reveal';
import LoadingScreen from '../components/LoadingScreen';
import EmptyState from '../components/EmptyState';

export default function Movies() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || 'NOW_SHOWING';
  const [movies, setMovies] = useState(null);
  const [genres, setGenres] = useState([]);
  const [genre, setGenre] = useState(params.get('genre') || '');
  const [languages, setLanguages] = useState([]);
  const [language, setLanguage] = useState(params.get('language') || '');
  const [sort, setSort] = useState(params.get('sort') || 'release_date');
  const [search, setSearch] = useState(params.get('q') || '');
  const [searchInput, setSearchInput] = useState(params.get('q') || '');

  useEffect(() => {
    api
      .get('/movies/genres')
      .then(({ data }) => setGenres(data.data.genres || []))
      .catch(() => setGenres([]));
  }, []);

  useEffect(() => {
    setMovies(null);
    const timer = setTimeout(() => {
      api
        .get('/movies', {
          params: {
            status,
            genres: genre || undefined,
            languages: language || undefined,
            sort,
            search: search || undefined,
          },
        })
        .then(({ data }) => {
          setMovies(data.data.movies || []);
          if (data.data.filters) setLanguages(data.data.filters.languages || []);
        })
        .catch(() => setMovies([]));
    }, 250);
    return () => clearTimeout(timer);
  }, [status, genre, language, sort, search]);

  const setStatus = (s) => {
    setGenre('');
    setParams((p) => {
      p.set('status', s);
      return p;
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="section-title mb-6">Discover Movies</h1>

      {/* Status tabs */}
      <div className="mb-6 inline-flex rounded-xl border border-white/10 bg-midnight-900 p-1">
        {[
          { key: 'NOW_SHOWING', label: 'Now Showing' },
          { key: 'COMING_SOON', label: 'Coming Soon' },
          { key: 'ALL', label: 'All Movies' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setStatus(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
              status === t.key
                ? 'bg-cine-gold text-midnight-950 shadow-glow-soft'
                : 'text-white/60 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search + Filters + Sort */}
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setSearch(searchInput.trim());
            }}
            className="input pr-10"
            placeholder="Search by title… (press Enter)"
          />
          <button
            onClick={() => setSearch(searchInput.trim())}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-cine-gold"
            aria-label="Search"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>
        </div>
        <select value={genre} onChange={(e) => setGenre(e.target.value)} className="input">
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g.genre_id} value={g.name}>
              {g.name}
            </option>
          ))}
        </select>
        <select value={language} onChange={(e) => setLanguage(e.target.value)} className="input">
          <option value="">All Languages</option>
          {languages.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input">
          <option value="release_date">Sort: Newest</option>
          <option value="rating">Sort: Highest Rated</option>
          <option value="title">Sort: A → Z</option>
        </select>
      </div>

      {!movies ? (
        <LoadingScreen />
      ) : movies.length === 0 ? (
        <EmptyState title="No movies found" message="Try a different filter or search." />
      ) : (
        <>
          <p className="mb-4 text-sm text-white/40">
            {movies.length} film{movies.length !== 1 ? 's' : ''} on the billboard
          </p>
          {/* Poster masonry */}
          <div className="columns-2 gap-5 sm:columns-3 lg:columns-4 xl:columns-5 [&>*]:mb-5">
            {movies.map((m, i) => (
              <Reveal key={m.movie_id} delay={(i % 6) * 60} className="break-inside-avoid">
                <MovieCard movie={m} />
              </Reveal>
            ))}
          </div>
        </>
      )}
    </div>
  );
}