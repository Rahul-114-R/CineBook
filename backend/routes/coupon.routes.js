const express = require('express');
const router = express.Router();
const couponController = require('../controllers/coupon.controller');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

// Public
router.get('/', couponController.listCoupons);
router.post('/validate', couponController.validateCoupon);

// Admin coupon management
router.use('/admin', requireAuth, requireRole('ADMIN'));
router.get('/admin', couponController.listAllCoupons);
router.post('/', requireAuth, requireRole('ADMIN'), couponController.createCoupon);
router.put('/:id', requireAuth, requireRole('ADMIN'), couponController.updateCoupon);
router.patch('/:id/toggle', requireAuth, requireRole('ADMIN'), couponController.toggleCoupon);
router.delete('/:id', requireAuth, requireRole('ADMIN'), couponController.deleteCoupon);

module.exports = router;