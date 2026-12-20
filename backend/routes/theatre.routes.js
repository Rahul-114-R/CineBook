const express = require('express');
const router = express.Router();

const theatreController = require('../controllers/theatre.controller');
const { validate } = require('../middleware/validate.middleware');

router.get('/', theatreController.listTheatres);
router.get('/cities', theatreController.listCities);
router.get('/:id', validate.ids('id'), theatreController.getTheatre);
router.get('/:id/shows', validate.ids('id'), theatreController.getTheatreShows);

module.exports = router;