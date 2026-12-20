const notificationRepository = require('../repositories/notification.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/notifications?limit=&unreadOnly=
const listNotifications = asyncHandler(async (req, res) => {
  const { limit = 30, unreadOnly } = req.query;
  const [notifications, unread] = await Promise.all([
    notificationRepository.listForUser(req.user.user_id, {
      unreadOnly: unreadOnly === 'true',
      limit: Number(limit),
    }),
    notificationRepository.unreadCount(req.user.user_id),
  ]);
  apiSuccess(res, { notifications, unread });
});

// PATCH /api/notifications/:id/read
const markRead = asyncHandler(async (req, res) => {
  await notificationRepository.markRead(req.user.user_id, Number(req.params.id));
  apiSuccess(res, {}, 'Marked as read');
});

// PATCH /api/notifications/read-all
const markAllRead = asyncHandler(async (req, res) => {
  await notificationRepository.markAllRead(req.user.user_id);
  apiSuccess(res, {}, 'All notifications marked as read');
});

module.exports = { listNotifications, markRead, markAllRead };