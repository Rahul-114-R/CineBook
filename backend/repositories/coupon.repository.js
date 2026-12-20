const { promisePool } = require('../config/db');

async function listActive() {
  const [rows] = await promisePool.query(
    `SELECT coupon_id, code, description, discount_type, discount_value,
            min_booking_amount, max_discount, valid_from, valid_until,
            usage_limit, times_used
       FROM coupons
      WHERE is_active = 1
        AND valid_from <= NOW()
        AND valid_until >= NOW()
        AND (usage_limit IS NULL OR times_used < usage_limit)
      ORDER BY valid_until`
  );
  return rows;
}

async function findByCode(code) {
  const [rows] = await promisePool.query(
    'SELECT * FROM coupons WHERE code = ? LIMIT 1',
    [code]
  );
  return rows[0] || null;
}

// Server-side validation used at checkout time.
async function validate(code) {
  const coupon = await findByCode(code);
  if (!coupon) return { ok: false, reason: 'coupon_invalid' };
  if (!coupon.is_active) return { ok: false, reason: 'coupon_inactive' };
  if (new Date(coupon.valid_until) < new Date()) return { ok: false, reason: 'coupon_expired' };
  if (new Date(coupon.valid_from) > new Date()) return { ok: false, reason: 'coupon_not_started' };
  if (coupon.usage_limit && coupon.times_used >= coupon.usage_limit) {
    return { ok: false, reason: 'coupon_exhausted' };
  }
  return { ok: true, coupon };
}

// Compute a valid discount for a pre-tax ticket subtotal.
function computeDiscount(coupon, ticketSubtotal) {
  if (!coupon || ticketSubtotal < Number(coupon.min_booking_amount)) {
    return 0;
  }
  let discount = 0;
  if (coupon.discount_type === 'FIXED') {
    discount = Number(coupon.discount_value);
  } else {
    discount = ticketSubtotal * (Number(coupon.discount_value) / 100);
    if (coupon.max_discount !== null && discount > Number(coupon.max_discount)) {
      discount = Number(coupon.max_discount);
    }
  }
  return Math.min(discount, ticketSubtotal);
}

async function incrementUsage(couponId, conn) {
  const db = conn && typeof conn.query === 'function' ? conn : promisePool;
  await db.query(
    'UPDATE coupons SET times_used = times_used + 1 WHERE coupon_id = ?',
    [couponId]
  );
}

// ---- Admin management ------------------------------------------------------

async function listAll() {
  const [rows] = await promisePool.query(
    `SELECT coupon_id, code, description, discount_type, discount_value,
            min_booking_amount, max_discount, valid_from, valid_until,
            usage_limit, times_used, is_active, created_at
       FROM coupons
      ORDER BY coupon_id DESC`
  );
  return rows;
}

async function create(data) {
  const [result] = await promisePool.query(
    `INSERT INTO coupons
       (code, description, discount_type, discount_value, min_booking_amount,
        max_discount, valid_from, valid_until, usage_limit, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      String(data.code).trim().toUpperCase(),
      data.description || '',
      data.discount_type,
      data.discount_value,
      data.min_booking_amount || 0,
      data.max_discount ?? null,
      data.valid_from || new Date(),
      data.valid_until,
      data.usage_limit ?? null,
      data.is_active ? 1 : 0,
    ]
  );
  return result.insertId;
}

async function update(couponId, data) {
  const fields = [];
  const values = [];
  if (data.code !== undefined) { fields.push('code = ?'); values.push(String(data.code).trim().toUpperCase()); }
  if (data.description !== undefined) { fields.push('description = ?'); values.push(data.description); }
  if (data.discount_type !== undefined) { fields.push('discount_type = ?'); values.push(data.discount_type); }
  if (data.discount_value !== undefined) { fields.push('discount_value = ?'); values.push(data.discount_value); }
  if (data.min_booking_amount !== undefined) { fields.push('min_booking_amount = ?'); values.push(data.min_booking_amount); }
  if (data.max_discount !== undefined) { fields.push('max_discount = ?'); values.push(data.max_discount ?? null); }
  if (data.valid_from !== undefined) { fields.push('valid_from = ?'); values.push(data.valid_from); }
  if (data.valid_until !== undefined) { fields.push('valid_until = ?'); values.push(data.valid_until); }
  if (data.usage_limit !== undefined) { fields.push('usage_limit = ?'); values.push(data.usage_limit ?? null); }
  if (data.is_active !== undefined) { fields.push('is_active = ?'); values.push(data.is_active ? 1 : 0); }
  if (fields.length === 0) return;
  values.push(couponId);
  await promisePool.query(`UPDATE coupons SET ${fields.join(', ')} WHERE coupon_id = ?`, values);
}

async function remove(couponId) {
  await promisePool.query('DELETE FROM coupons WHERE coupon_id = ?', [couponId]);
}

module.exports = {
  listActive,
  findByCode,
  validate,
  computeDiscount,
  incrementUsage,
  listAll,
  create,
  update,
  remove,
};