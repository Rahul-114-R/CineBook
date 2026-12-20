const express = require('express');
const router = express.Router();

const seatLockController = require('../controllers/seatLock.controller');

// POST /api/seat-locks  - acquire temporary locks on seats
router.post('/', seatLockController.lockSeats);
// DELETE /api/seat-locks - release own locks
router.delete('/', seatLockController.releaseSeats);

module.exports = router;