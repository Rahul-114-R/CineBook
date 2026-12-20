import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import LoadingScreen from '../components/LoadingScreen';
import ErrorState from '../components/ErrorState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import fallback from '../assets/fallback-poster.svg';

function Stars({ value }) {
  return (
    <span className="text-cine-gold">
      {'★'.repeat(Math.round(value))}
      <span className="text-white/15">{'★'.repeat(5 - Math.round(value))}</span>
    </span>
  );
}

export default function MovieDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const [movie, setMovie] = useState(null);
  const [error, setError] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, review_text: '' });
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setError(null);
    api
      .get(`/movies/${id}`)
      .then(({ data }) => setMovie(data.data.movie))
      .catch((e) => setError(e.message));
  };

  useEffect(load, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/reviews', { movie_id: Number(id), ...reviewForm });
      toast.success('Review submitted!');
      setReviewForm({ rating: 5, review_text: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (error) return <ErrorState title="Error" message={error} retry={load} />;
  if (!movie) return <LoadingScreen />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Backdrop */}
      <div
        className="relative h-64 md:h-80 rounded-2xl overflow-hidden bg-midnight-800 mb-8"
        style={
          movie.backdrop_url
            ? { backgroundImage: `url(${movie.backdrop_url})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : {}
        }
      >
        <div className="absolute inset-0 bg-gradient-to-t from-midnight-950 via-midnight-950/40 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-wrap items-end gap-4">
          <h1 className="font-display text-3xl md:text-5xl font-extrabold text-white drop-shadow">
            {movie.title}
          </h1>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Poster + actions */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card overflow-hidden">
            <img
              src={movie.poster_url || fallback}
              alt={movie.title}
              className="aspect-[2/3] w-full object-cover"
              onError={(e) => (e.currentTarget.src = fallback)}
            />
          </div>
          <div className="grid gap-3">
            {movie.release_status === 'NOW_SHOWING' && (
              <Link to={`/book/movie/${id}`} className="btn-primary w-full !py-3 !text-base">
                🎟️ Book Tickets
              </Link>
            )}
            <Link to="/search" className="btn-ghost w-full">
              🔍 Find a theatre
            </Link>
          </div>
        </div>

        {/* Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="chip bg-cine-gold/15 text-cine-gold">⭐ {(Number(movie.rating) || 0).toFixed(1)}</span>
              <span className="text-white/50 text-sm">{movie.language} · {movie.certification}</span>
              <span className="text-white/50 text-sm">⏱️ {movie.duration_minutes} min</span>
              <span className="text-white/50 text-sm">📅 {movie.release_date?.slice(0, 10)}</span>
              {movie.is_3d === 1 && <span className="chip bg-cine-gold/20 text-cine-gold">3D</span>}
            </div>

            <p className="text-white/40 text-sm mb-2">
              <span className="font-semibold text-white/70">Genres:</span> {movie.genres || '—'}
            </p>
            <p className="text-white/70 leading-relaxed">{movie.description}</p>
          </div>

          {/* Cast & Crew */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="card p-6">
              <h3 className="label mb-3">Cast</h3>
              <div className="space-y-2">
                {(movie.cast || []).map((c) => (
                  <div key={c.actor_id} className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-white">{c.name}</span>
                    <span className="text-white/40">as {c.character_name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <h3 className="label mb-3">Directed by</h3>
              <div className="space-y-1 text-sm text-white/80">
                {(movie.directors || []).map((d) => (
                  <div key={d.director_id}>{d.name}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Reviews */}
          <div className="card p-6">
            <h3 className="section-title text-xl mb-4">Reviews</h3>

            {user ? (
              <form onSubmit={submitReview} className="mb-6 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-white/50">Your rating:</span>
                  <div className="flex gap-1 text-2xl">
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setReviewForm((f) => ({ ...f, rating: r }))}
                        className={r <= reviewForm.rating ? 'text-cine-gold' : 'text-white/15'}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <textarea
                  value={reviewForm.review_text}
                  onChange={(e) => setReviewForm((f) => ({ ...f, review_text: e.target.value }))}
                  placeholder="Tell others what you thought…"
                  className="input min-h-[80px]"
                />
                <button type="submit" className="btn-primary" disabled={submitting}>
                  {submitting ? 'Posting…' : 'Post review'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-white/40 mb-6">
                <Link to="/login" className="text-cine-gold">Sign in</Link> to post a review.
              </p>
            )}

            {(movie.reviews || []).length === 0 ? (
              <p className="text-white/40 text-sm">No reviews yet. Be the first!</p>
            ) : (
              <div className="space-y-4">
                {movie.reviews.map((r) => (
                  <div key={r.review_id} className="border-t border-white/5 pt-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-white">{r.user_name}</span>
                      <span className="text-xs text-white/40">
                        {new Date(r.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <Stars value={r.rating} />
                    {r.review_text && (
                      <p className="text-sm text-white/60 mt-1">{r.review_text}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}