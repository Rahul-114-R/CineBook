
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import MovieCard from '../components/MovieCard';
import Reveal from '../components/Reveal';
import LoadingScreen from '../components/LoadingScreen';

function PosterSlider() {
  const [movies, setMovies] = useState(null);
  const [index, setIndex] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [screenWidth, setScreenWidth] = useState(
    () => typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  const wrapRef = useRef(null);
  const paused = useRef(false);

  useEffect(() => {
    api
      .get('/movies', { params: { status: 'NOW_SHOWING', sort: 'rating', limit: 6 } })
      .then(({ data }) => {
        const list = data.data.movies || [];
        setMovies(list.slice(0, 6));
      })
      .catch(() => setMovies([]));
  }, []);

  useEffect(() => {
    const updateWidth = () => setScreenWidth(window.innerWidth);

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  useEffect(() => {
    if (!movies || movies.length < 2) return;

    const t = setInterval(() => {
      if (!paused.current) setIndex((i) => (i + 1) % movies.length);
    }, 4000);

    return () => clearInterval(t);
  }, [movies]);

  const onMove = (e) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;

    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;

    setTilt({ x: py * 10, y: px * 14 });
  };

  if (!movies) {
    return <div className="py-28"><LoadingScreen label="Rolling the reels..." /></div>;
  }

  if (movies.length === 0) return null;

  const n = movies.length;
  const angle = 360 / n;
  const front = movies[index];

  // Adapt poster size and carousel depth to the screen.
  const posterWidth =
    screenWidth < 380 ? 130 :
    screenWidth < 640 ? 150 :
    screenWidth < 1024 ? 190 : 240;

  const posterHeight = posterWidth * 1.5;

  const radius =
    screenWidth < 380 ? 145 :
    screenWidth < 640 ? 170 :
    screenWidth < 1024 ? 240 : 320;

  return (
    <section
      className="relative overflow-hidden"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => {
        paused.current = false;
        setTilt({ x: 0, y: 0 });
      }}
      onMouseMove={onMove}
      ref={wrapRef}
    >
      <div className="absolute inset-0 cinematic-hero-navy" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-midnight-950" />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-16 text-center sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-28">
        <Reveal>
          <span className="chip bg-cine-silver/10 text-cine-silver border border-cine-silver/20 mb-5">
            ✨ Now in stunning 3D
          </span>

          <h1 className="font-display text-4xl font-bold leading-none tracking-wide sm:text-5xl md:text-7xl">
            <span className="text-white">Your</span>{' '}
            <span className="silver-text">Cinema</span>
            <br />
            <span className="text-white">Reimagined</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm text-white/60 sm:text-base">
            Pick a movie, choose your exact 3D seat, order snacks, and book in seconds.
          </p>
        </Reveal>

        {/* Responsive 3D carousel */}
        <div
          className="relative mx-auto mt-8 h-[250px] w-full max-w-4xl overflow-hidden sm:mt-12 sm:h-[300px] lg:mt-14 lg:h-[360px]"
          style={{ perspective: '1200px' }}
        >
          <div
            className="relative h-full w-full"
            style={{
              transformStyle: 'preserve-3d',
              transition: 'transform 0.5s ease',
            }}
          >
            <div
              className="relative h-full w-full"
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateY(${-index * angle + tilt.y}deg) rotateX(${tilt.x}deg)`,
                transition: 'transform 0.9s cubic-bezier(.22,1,.36,1)',
              }}
            >
              {movies.map((m, i) => {
                const active = i === index;

                return (
                  <Link
                    key={m.movie_id}
                    to={`/movies/${m.movie_id}`}
                    className="absolute left-1/2 top-1/2 block"
                    style={{
                      width: `${posterWidth}px`,
                      height: `${posterHeight}px`,
                      marginLeft: `${-posterWidth / 2}px`,
                      marginTop: `${-posterHeight / 2}px`,
                      transform: `rotateY(${i * angle}deg) translateZ(${radius}px)`,
                      transformStyle: 'preserve-3d',
                    }}
                  >
                    <div
                      className={`relative h-full w-full overflow-hidden rounded-xl border transition-all duration-500 ${
                        active
                          ? 'border-cine-silver/60 shadow-[0_30px_80px_-24px_rgba(201,212,230,0.40)] scale-105'
                          : 'border-white/10 opacity-70'
                      }`}
                      style={{ backfaceVisibility: 'hidden' }}
                    >
                      <img
                        src={m.poster_url}
                        alt={m.title}
                        className="h-full w-full object-cover"
                        onError={(e) => (e.currentTarget.style.display = 'none')}
                      />

                      <div
                        className={`pointer-events-none absolute inset-0 ${
                          active
                            ? 'bg-gradient-to-t from-midnight-950/60 via-transparent to-transparent'
                            : 'bg-midnight-950/40'
                        }`}
                      />

                      {active && (
                        <span className="absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap chip bg-cine-silver/20 text-cine-silver backdrop-blur">
                          ★ {(Number(m.rating) || 0).toFixed(1)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="pointer-events-none absolute left-1/2 top-[94%] h-8 w-[70%] max-w-[420px] -translate-x-1/2 rounded-[100%] bg-cine-silver/20 blur-2xl animate-glow-pulse" />
        </div>

        {/* Front movie information */}
        {front && (
          <Reveal delay={120}>
            <div className="mx-auto mt-6 max-w-xl sm:mt-10">
              <h2 className="font-display text-2xl font-bold tracking-wide text-white sm:text-3xl md:text-4xl">
                {front.title}
              </h2>

              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-white/40">
                {front.language} · {front.genres || 'Blockbuster'}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to={`/movies/${front.movie_id}`}
                  className="btn !px-6 !py-3 bg-cine-silver text-midnight-950 hover:bg-white hover:shadow-[0_0_40px_-8px_rgba(201,212,230,0.5)] sm:!px-8"
                >
                  Book Now →
                </Link>

                <Link
                  to={`/movies/${front.movie_id}`}
                  className="btn !px-6 !py-3 border border-cine-silver/40 text-cine-silver hover:bg-cine-silver/10 sm:!px-8"
                >
                  Details
                </Link>
              </div>
            </div>
          </Reveal>
        )}

        {/* Carousel controls */}
        <div className="mt-6 flex items-center justify-center gap-3 sm:mt-8">
          <button
            onClick={() => setIndex((i) => (i - 1 + n) % n)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-midnight-900/80 text-white/70 transition hover:border-cine-silver/40 hover:text-cine-silver"
            aria-label="Previous movie"
          >
            ←
          </button>

          <div className="flex items-center gap-2">
            {movies.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Poster ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? 'w-6 bg-cine-silver' : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => setIndex((i) => (i + 1) % n)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-midnight-900/80 text-white/70 transition hover:border-cine-silver/40 hover:text-cine-silver"
            aria-label="Next movie"
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}

function FilmStripDivider() {
  return <div className="film-strip" />;
}

function MoviesRow({ title, filter, to }) {
  const [movies, setMovies] = useState(null);

  useEffect(() => {
    api
      .get('/movies', { params: filter })
      .then(({ data }) => setMovies(data.data.movies || []))
      .catch(() => setMovies([]));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <Reveal>
        <div className="mb-6 flex items-center justify-between gap-3">
          <h2 className="section-title">{title}</h2>

          <Link
            to={to}
            className="shrink-0 text-xs font-medium uppercase tracking-wider text-cine-silver hover:underline sm:text-sm"
          >
            View all →
          </Link>
        </div>
      </Reveal>

      {!movies ? (
        <LoadingScreen label="Loading movies..." />
      ) : movies.length === 0 ? (
        <p className="text-white/40">No movies found.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-5">
          {movies.slice(0, 10).map((m, i) => (
            <Reveal key={m.movie_id} delay={(i % 5) * 70}>
              <MovieCard movie={m} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

function ValueProps() {
  const items = [
    { icon: '🪑', title: '3D Seat Picker', desc: 'Visualize the hall and choose your exact seat in immersive 3D before booking.' },
    { icon: '🍿', title: 'Snack Court', desc: 'Pre-order popcorn, drinks and combos so they are ready when you arrive.' },
    { icon: '🎟️', title: 'Instant Confirmation', desc: 'Real-time seat locking and instant e-tickets the moment you pay.' },
    { icon: '🎬', title: 'Cinema-Grade Tech', desc: 'Dolby Atmos, IMAX and MX4D halls across a curated city network.' },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {items.map((f, i) => (
          <Reveal key={f.title} delay={i * 90}>
            <div className="card group h-full p-4 transition-all duration-300 hover:-translate-y-1 hover:border-cine-silver/30 sm:p-6">
              <div className="mb-3 text-3xl transition-transform duration-300 group-hover:scale-125">
                {f.icon}
              </div>

              <h3 className="font-display mb-1 text-xl font-bold tracking-wide text-white">
                {f.title}
              </h3>

              <p className="text-sm text-white/50">{f.desc}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="pb-10">
      <PosterSlider />
      <FilmStripDivider />
      <MoviesRow
        title="Now Showing"
        filter={{ status: 'NOW_SHOWING', sort: 'release_date' }}
        to="/movies?status=NOW_SHOWING"
      />
      <MoviesRow
        title="Coming Soon"
        filter={{ status: 'COMING_SOON', sort: 'release_date' }}
        to="/movies?status=COMING_SOON"
      />
      <FilmStripDivider />
      <ValueProps />
    </div>
  );
}
