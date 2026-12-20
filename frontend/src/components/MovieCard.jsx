import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function MovieCard({ movie }) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});
  const releaseBadge = movie.release_status === 'COMING_SOON';

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setStyle({
      transform: `rotateY(${px * 14}deg) rotateX(${py * -12}deg) translateZ(8px)`,
    });
  };

  const onLeave = () => setStyle({ transform: 'rotateX(0) rotateY(0) translateZ(0)' });

  return (
    <Link
      to={`/movies/${movie.movie_id}`}
      className="tilt-wrap group block"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      ref={ref}
    >
      <div
        className="tilt-inner card relative overflow-hidden !rounded-xl hover:border-cine-gold/40 transition-colors duration-300"
        style={style}
      >
        <div className="relative aspect-[2/3] overflow-hidden bg-gradient-to-br from-[#22346f] via-[#141b3f] to-[#0a0f24]">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3">
            <span className="text-4xl opacity-30">🎬</span>
            <span className="text-center font-display text-sm font-semibold uppercase tracking-widest text-white/30">
              {movie.title}
            </span>
          </div>
          <img
            src={movie.poster_url}
            alt={movie.title}
            loading="lazy"
            className="relative h-full w-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-transparent to-transparent opacity-80" />
          <div className="spotlight-sweep absolute inset-0" />

          {releaseBadge ? (
            <span className="absolute left-3 top-3 chip bg-cine-red text-white shadow-deep">
              Coming Soon
            </span>
          ) : (
            <span className="absolute left-3 top-3 chip bg-black/50 text-cine-gold backdrop-blur border border-cine-gold/30">
              ⭐ {(Number(movie.rating) || 0).toFixed(1)}
            </span>
          )}
          <span className="absolute right-3 top-3 chip bg-black/50 text-white/70 backdrop-blur border border-white/15 text-[10px]">
            {movie.certification || 'UA'}
          </span>
        </div>

        <div className="p-3.5">
          <h3 className="font-display truncate text-lg font-bold tracking-wide text-white">{movie.title}</h3>
          <p className="mt-0.5 truncate text-[11px] text-white/40 uppercase tracking-wide">
            {movie.language} · {movie.genres || 'Blockbuster'}
          </p>
          {!releaseBadge && (
            <div className="mt-2.5">
              <span className="btn-primary !px-3.5 !py-1.5 !text-[11px]">
                Book Now →
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}