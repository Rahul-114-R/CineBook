const express = require('express');
const router = express.Router();

const reportController = require('../controllers/report.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

// Both admins and theatre managers can view reports.
router.use(requireAuth, requireRole('ADMIN', 'THEATRE_MANAGER'));

router.get('/booking', reportController.bookingReport);
router.get('/revenue', reportController.revenueReport);
router.get('/occupancy', reportController.occupancyReport);
router.get('/movie-popularity', reportController.moviePopularity);

module.exports = router;