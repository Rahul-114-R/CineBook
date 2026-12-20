const express = require('express');
const router = express.Router();

const { requireAuth, requireRole } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const contentAdmin = require('../controllers/contentAdmin.controller');
const theatreAdmin = require('../controllers/theatreAdmin.controller');
const showAdmin = require('../controllers/showAdmin.controller');
const adminDashboard = require('../controllers/adminDashboard.controller');

// Every /api/admin route requires an ADMIN session.
router.use(requireAuth, requireRole('ADMIN'));

// Movies
router.post('/movies', contentAdmin.createMovie);
router.put('/movies/:id', validate.ids('id'), contentAdmin.updateMovie);
router.patch('/movies/:id/status', validate.ids('id'), contentAdmin.setMovieStatus);
router.get('/movies', contentAdmin.listAllMovies);

// Genres
router.get('/genres', contentAdmin.listGenres);
router.post('/genres', contentAdmin.createGenre);
router.put('/genres/:id', validate.ids('id'), contentAdmin.updateGenre);
router.delete('/genres/:id', validate.ids('id'), contentAdmin.deleteGenre);

// Actors
router.get('/actors', contentAdmin.listActors);
router.post('/actors', contentAdmin.createActor);

// Directors
router.get('/directors', contentAdmin.listDirectors);
router.post('/directors', contentAdmin.createDirector);

// Theatres
router.get('/theatres', theatreAdmin.listTheatres);
router.post('/theatres', theatreAdmin.createTheatre);
router.put('/theatres/:id', validate.ids('id'), theatreAdmin.updateTheatre);
router.post('/theatres/assign-manager', theatreAdmin.assignManager);

// Screens
router.get('/theatres/:theatreId/screens', validate.ids('theatreId'), theatreAdmin.listScreens);
router.post('/theatres/:theatreId/screens', validate.ids('theatreId'), theatreAdmin.createScreen);

// Seats
router.get('/screens/:screenId/seats', validate.ids('screenId'), theatreAdmin.listSeats);
router.post('/screens/:screenId/seats/generate', validate.ids('screenId'), theatreAdmin.generateSeats);

// Shows
router.get('/shows', showAdmin.listShows);
router.post('/shows', showAdmin.createShow);
router.put('/shows/:id', validate.ids('id'), showAdmin.updateShow);

// Dashboard + users + bookings
router.get('/dashboard', adminDashboard.getDashboard);
router.get('/users', adminDashboard.listUsers);
router.patch('/users/:id/status', validate.ids('id'), adminDashboard.setUserStatus);
router.get('/bookings', adminDashboard.listAllBookings);

module.exports = router;