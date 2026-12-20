const favoriteRepository = require('../repositories/favorite.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/favorites/movies
const getFavoriteMovies = asyncHandler(async (req, res) => {
  const movies = await favoriteRepository.listFavoriteMovies(req.user.user_id);
  apiSuccess(res, { movies });
});

// POST /api/favorites/movies/toggle  { movie_id }
const toggleFavoriteMovie = asyncHandler(async (req, res) => {
  const { movie_id } = req.body;
  if (!movie_id) throw new AppError('movie_id is required', 400);
  const result = await favoriteRepository.toggleMovie(req.user.user_id, Number(movie_id));
  apiSuccess(res, result, result.favorited ? 'Added to favorites' : 'Removed from favorites');
});

// GET /api/favorites/theatres
const getFavoriteTheatres = asyncHandler(async (req, res) => {
  const theatres = await favoriteRepository.listFavoriteTheatres(req.user.user_id);
  apiSuccess(res, { theatres });
});

// POST /api/favorites/theatres/toggle  { theatre_id }
const toggleFavoriteTheatre = asyncHandler(async (req, res) => {
  const { theatre_id } = req.body;
  if (!theatre_id) throw new AppError('theatre_id is required', 400);
  const result = await favoriteRepository.toggleTheatre(req.user.user_id, Number(theatre_id));
  apiSuccess(res, result, result.favorited ? 'Added to favorites' : 'Removed from favorites');
});

module.exports = {
  getFavoriteMovies,
  toggleFavoriteMovie,
  getFavoriteTheatres,
  toggleFavoriteTheatre,
};