const express = require('express');
const router = express.Router();

const reviewController = require('../controllers/review.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

router.get('/mine', requireAuth, reviewController.myReviews);
router.get('/movie/:movieId', validate.ids('movieId'), reviewController.movieReviews);
router.post('/', requireAuth, reviewController.createReview);

module.exports = router;