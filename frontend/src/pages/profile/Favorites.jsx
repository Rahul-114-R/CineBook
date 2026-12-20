import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import MovieCard from '../../components/MovieCard';
import LoadingScreen from '../../components/LoadingScreen';
import EmptyState from '../../components/EmptyState';
import { useToast } from '../../components/Toast';

export default function Favorites() {
  const toast = useToast();
  const [movies, setMovies] = useState(null);

  const load = () => {
    setMovies(null);
    api
      .get('/favorites/movies')
      .then(({ data }) => setMovies(data.data.movies || []))
      .catch(() => setMovies([]));
  };

  useEffect(load, []);

  const remove = async (movieId) => {
    try {
      await api.post('/favorites/movies/toggle', { movie_id: movieId });
      toast.info('Removed from favorites');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="section-title mb-6">Favorite Movies</h1>

      {!movies ? (
        <LoadingScreen />
      ) : movies.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          message="Tap the heart on any movie to save it here."
          action={<Link to="/movies" className="btn-primary">Explore movies</Link>}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {movies.map((m) => (
            <div key={m.movie_id} className="relative">
              <MovieCard movie={m} />
              <button
                onClick={() => remove(m.movie_id)}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-cine-red/80 text-white backdrop-blur"
                title="Remove from favorites"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}