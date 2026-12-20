import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';

export default function Reviews() {
  const [reviews, setReviews] = useState(null);

  useEffect(() => {
    setReviews(null);
    api
      .get('/reviews/mine')
      .then(({ data }) => setReviews(data.data.reviews || []))
      .catch(() => setReviews([]));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="section-title mb-6">My Reviews</h1>

      {!reviews ? (
        <LoadingScreen />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          message="Reviews you post on movies will appear here."
          action={<Link to="/movies" className="btn-primary">Browse movies</Link>}
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.review_id} className="card p-5">
              <div className="flex items-center justify-between mb-2">
                <Link to={`/movies/${r.movie_id}`} className="font-semibold text-white hover:text-cine-gold">
                  {r.movie_title} →
                </Link>
                <span className="chip bg-cine-gold/15 text-cine-gold">
                  {'★'.repeat(r.rating)}
                  <span className="text-white/20">{'★'.repeat(5 - r.rating)}</span>
                </span>
              </div>
              {r.review_text && <p className="text-sm text-white/60">{r.review_text}</p>}
              <p className="mt-2 text-xs text-white/30">{new Date(r.created_at).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}