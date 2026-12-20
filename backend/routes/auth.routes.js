const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth.middleware');
const { validate } = require('../middleware/validate.middleware');

router.post('/register', validate.register, authController.register);
router.post('/login', validate.login, authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.me);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// Example of a protected route using session auth:
router.get('/protected', requireAuth, (req, res) => {
  res.json({ success: true, data: { user: req.user }, message: 'Authenticated' });
});

module.exports = router;