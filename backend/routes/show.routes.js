const express = require('express');
const router = express.Router();

const showController = require('../controllers/show.controller');
const seatLockController = require('../controllers/seatLock.controller');
const { validate } = require('../middleware/validate.middleware');

router.get('/date-options', showController.dateOptions);
router.get('/', showController.listShows);
router.get('/:id', validate.ids('id'), showController.getShow);
router.get('/:id/availability', validate.ids('id'), seatLockController.showAvailability);

module.exports = router;