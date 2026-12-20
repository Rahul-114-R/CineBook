const express = require('express');
const router = express.Router();

const profileController = require('../controllers/profile.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.use(requireAuth);

router.get('/', profileController.getProfile);
router.put('/', profileController.updateProfile);

module.exports = router;