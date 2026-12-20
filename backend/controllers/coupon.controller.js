const couponRepository = require('../repositories/coupon.repository');
const foodRepository = require('../repositories/food.repository'); // eslint-disable-line no-unused-vars
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

// GET /api/coupons - all currently active coupons (Offers page)
const listCoupons = asyncHandler(async (req, res) => {
  const coupons = await couponRepository.listActive();
  apiSuccess(res, { coupons });
});

// POST /api/coupons/validate  { code, ticket_subtotal, food_subtotal }
// Quote-time estimate only; the booking procedure is the source of truth.
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, ticket_subtotal, food_subtotal = 0 } = req.body;
  if (!code) throw new AppError('Coupon code is required', 400);
  if (!ticket_subtotal) throw new AppError('ticket_subtotal is required', 400);

  const result = await couponRepository.validate(String(code));
  if (!result.ok) {
    throw new AppError(`Coupon ${code} is not valid (${result.reason})`, 400);
  }

  const discount = couponRepository.computeDiscount(
    result.coupon,
    Number(ticket_subtotal)
  );
  const subtotal = Number(ticket_subtotal) + Number(food_subtotal);

  apiSuccess(res, {
    coupon: {
      code: result.coupon.code,
      discount_type: result.coupon.discount_type,
      discount_value: result.coupon.discount_value,
      max_discount: result.coupon.max_discount,
      min_booking_amount: result.coupon.min_booking_amount,
      description: result.coupon.description,
    },
    discount,
    estimated_payable: subtotal - discount,
  });
});

// ---- Admin coupon management ----------------------------------------------

const listAllCoupons = asyncHandler(async (_req, res) => {
  const coupons = await couponRepository.listAll();
  apiSuccess(res, { coupons });
});

const createCoupon = asyncHandler(async (req, res) => {
  const {
    code, description, discount_type, discount_value,
    min_booking_amount, max_discount, valid_from, valid_until, usage_limit, is_active,
  } = req.body;

  if (!code || !discount_type || discount_value == null) {
    throw new AppError('code, discount_type and discount_value are required', 400);
  }
  if (!['PERCENTAGE', 'FIXED'].includes(discount_type)) {
    throw new AppError('discount_type must be PERCENTAGE or FIXED', 400);
  }
  if (discount_value <= 0) {
    throw new AppError('discount_value must be greater than zero', 400);
  }
  if (!valid_until) {
    throw new AppError('valid_until is required', 400);
  }

  const existing = await couponRepository.findByCode(String(code).trim().toUpperCase());
  if (existing) throw new AppError('A coupon with this code already exists', 409);

  const couponId = await couponRepository.create({
    code, description, discount_type, discount_value,
    min_booking_amount, max_discount, valid_from, valid_until, usage_limit, is_active,
  });

  apiSuccess(res, { coupon_id: couponId }, 'Coupon created', 201);
});

const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { code } = req.body;
  if (code) {
    const existing = await couponRepository.findByCode(String(code).trim().toUpperCase());
    if (existing && existing.coupon_id !== Number(id)) {
      throw new AppError('A coupon with this code already exists', 409);
    }
  }
  await couponRepository.update(Number(id), req.body);
  apiSuccess(res, {}, 'Coupon updated');
});

const toggleCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;
  if (typeof is_active !== 'boolean' && !(is_active === 1 || is_active === 0)) {
    throw new AppError('is_active boolean is required', 400);
  }
  await couponRepository.update(Number(id), { is_active });
  apiSuccess(res, {}, is_active ? 'Coupon activated' : 'Coupon deactivated');
});

const deleteCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  await couponRepository.remove(Number(id));
  apiSuccess(res, {}, 'Coupon deleted');
});

module.exports = {
  listCoupons,
  validateCoupon,
  listAllCoupons,
  createCoupon,
  updateCoupon,
  toggleCoupon,
  deleteCoupon,
};