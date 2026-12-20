const express = require('express');
const router = express.Router();

const favoriteController = require('../controllers/favorite.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

router.use(requireAuth);

router.get('/movies', favoriteController.getFavoriteMovies);
router.post('/movies/toggle', favoriteController.toggleFavoriteMovie);
router.get('/theatres', favoriteController.getFavoriteTheatres);
router.post('/theatres/toggle', favoriteController.toggleFavoriteTheatre);

module.exports = router;