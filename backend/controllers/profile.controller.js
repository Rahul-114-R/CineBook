const userRepository = require('../repositories/user.repository');
const bookingRepository = require('../repositories/booking.repository');
const favoriteRepository = require('../repositories/favorite.repository');
const reviewRepository = require('../repositories/review.repository');
const notificationRepository = require('../repositories/notification.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/profile  (requires auth) - profile + dashboard stats
const getProfile = asyncHandler(async (req, res) => {
  const userId = req.user.user_id;
  const [user, bookings, favorites, reviews, unreadNotifications] = await Promise.all([
    userRepository.findById(userId),
    bookingRepository.listByUser(userId, { limit: 10 }),
    favoriteRepository.listFavoriteMovies(userId),
    reviewRepository.listByUser(userId),
    notificationRepository.unreadCount(userId),
  ]);

  apiSuccess(res, {
    profile: user,
    stats: {
      bookings: await bookingRepository.countByUser(userId),
      favorites: favorites.length,
      reviews: reviews.length,
      unreadNotifications,
    },
    recentBookings: bookings,
  });
});

// PUT /api/profile  - update name/phone/profile_image
const updateProfile = asyncHandler(async (req, res) => {
  const { sanitizeBody } = require('../utils/sanitize');
  const { name, phone, profile_image } = sanitizeBody(req.body, {
    fields: ['name', 'phone', 'profile_image'],
    maxLength: 500,
  });
  if (!name && !phone && !profile_image && typeof profile_image !== 'string' && profile_image !== '') {
    throw new AppError('Nothing to update', 400);
  }
  const user = await userRepository.update(req.user.user_id, { name, phone, profile_image });
  apiSuccess(res, { profile: user }, 'Profile updated');
});

module.exports = { getProfile, updateProfile };