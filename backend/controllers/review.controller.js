const reviewRepository = require('../repositories/review.repository');
const bookingRepository = require('../repositories/booking.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// POST /api/reviews  { movie_id, booking_id?, rating, review_text }
const createReview = asyncHandler(async (req, res) => {
  let { movie_id, booking_id, rating, review_text } = req.body;

  if (!movie_id) throw new AppError('movie_id is required', 400);
  if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) {
    throw new AppError('Rating must be between 1 and 5', 400);
  }
  if (!review_text || String(review_text).trim().length < 10) {
    throw new AppError('Review must be at least 10 characters', 400);
  }

  // Only users with a confirmed/completed booking for this movie may review.
  const eligible = await reviewRepository.hasEligibleBooking(req.user.user_id, Number(movie_id));
  if (!eligible) throw new AppError('You can only review movies you have booked', 403);

  // If the client didn't send a booking, pick one of the user's eligible
  // bookings for this movie.
  if (!booking_id) {
    booking_id = await reviewRepository.earliestBookingForMovie(req.user.user_id, Number(movie_id));
  } else {
    // Verify the supplied booking belongs to the user and matches the movie.
    const booking = await bookingRepository.findById(Number(booking_id));
    if (!booking) throw new AppError('Booking not found', 404);
    if (booking.user_id !== req.user.user_id) throw new AppError('Not your booking', 403);
    if (Number(booking.movie_id) !== Number(movie_id)) {
      throw new AppError('Booking does not match the movie', 400);
    }
  }

  try {
    const review = await reviewRepository.create({
      userId: req.user.user_id,
      movieId: Number(movie_id),
      bookingId: Number(booking_id),
      rating: Number(rating),
      reviewText: String(review_text).trim(),
    });
    return apiSuccess(res, { review }, 'Review submitted', 201);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw new AppError('You have already reviewed this booking/movie', 409);
    }
    throw err;
  }
});

// GET /api/reviews/mine
const myReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewRepository.listByUser(req.user.user_id);
  apiSuccess(res, { reviews });
});

// GET /api/reviews/movie/:movieId
const movieReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewRepository.listByMovie(Number(req.params.movieId));
  apiSuccess(res, { reviews });
});

module.exports = { createReview, myReviews, movieReviews };