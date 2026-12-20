const express = require('express');
const router = express.Router();

const movieController = require('../controllers/movie.controller');
const genreRepository = require('../repositories/genre.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const { validate } = require('../middleware/validate.middleware');

// GET /api/movies
router.get('/', movieController.listMovies);
// GET /api/movies/genres  (before /:id so it is not swallowed)
router.get(
  '/genres',
  asyncHandler(async (req, res) => {
    const genres = await genreRepository.listAll();
    apiSuccess(res, { genres });
  })
);
// GET /api/movies/:id
router.get('/:id', validate.ids('id'), movieController.getMovie);
// GET /api/movies/:id/theatres
router.get('/:id/theatres', validate.ids('id'), movieController.getMovieTheatres);

module.exports = router;