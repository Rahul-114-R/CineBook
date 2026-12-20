const express = require('express');
const router = express.Router();

const { requireAuth, requireTheatreManager } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');
const managerDashboard = require('../controllers/managerDashboard.controller');

// Manager routes are restricted to THEATRE_MANAGER users and are scoped to
// the theatre id passed in the URL (or body/query).
router.use(requireAuth, requireTheatreManager);

router.get('/dashboard', managerDashboard.getDashboard);
router.get('/bookings', managerDashboard.listBookings);
router.get('/show/:showId/occupancy', validate.ids('showId'), managerDashboard.showOccupancy);

module.exports = router;