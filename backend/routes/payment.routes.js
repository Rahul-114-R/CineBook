const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/payment.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.get('/methods', paymentController.getMethods);
router.post('/simulate', paymentController.simulate);
router.get('/mine', requireAuth, paymentController.myPayments);

module.exports = router;