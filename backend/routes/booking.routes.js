const express = require('express');
const router = express.Router();

const bookingController = require('../controllers/booking.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

// All booking routes require a logged-in user with the active session.
router.use(requireAuth);

router.post('/', bookingController.createBooking);
router.post('/:id/cancel', validate.ids('id'), bookingController.cancelBooking);
router.get('/mine', bookingController.myBookings);
router.get('/:id', validate.ids('id'), bookingController.getBooking);

module.exports = router;