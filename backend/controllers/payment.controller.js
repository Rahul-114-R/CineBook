const paymentRepository = require('../repositories/payment.repository');
const { apiSuccess } = require('../utils/response');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');

const METHODS = [
  { id: 'UPI', label: 'UPI', icon: 'smartphone' },
  { id: 'CREDIT_CARD', label: 'Credit Card', icon: 'credit-card' },
  { id: 'DEBIT_CARD', label: 'Debit Card', icon: 'credit-card' },
  { id: 'NET_BANKING', label: 'Net Banking', icon: 'landmark' },
];

// GET /api/payments/methods
const getMethods = asyncHandler(async (req, res) => {
  apiSuccess(res, { methods: METHODS });
});

// POST /api/payments/simulate
// Fake gateway: validates shape of a demo payment (masked data only), then
// returns a transaction id. The real SUCCESS payment record is created inside
// the booking stored procedure - prices there are the authoritative ones.
const simulate = asyncHandler(async (req, res) => {
  const { method, amount, card, upi } = req.body;

  if (!METHODS.some((m) => m.id === method)) {
    throw new AppError('Invalid payment method', 400);
  }
  if (Number(amount) <= 0) throw new AppError('Invalid amount', 400);

  if (method === 'UPI') {
    const id = String((upi && (upi.id || upi.vpa)) || '').trim();
    if (!/^[a-zA-Z0-9._-]{3,}@[a-zA-Z]{2,}$/.test(id)) {
      throw new AppError('Enter a valid UPI ID (e.g. name@bank)', 400);
    }
  } else if (method === 'CREDIT_CARD' || method === 'DEBIT_CARD') {
    const num = String((card && card.number) || '').replace(/\s+/g, '');
    const exp = String((card && card.expiry) || '');
    const cvv = String((card && card.cvv) || '');
    if (!/^\d{16}$/.test(num)) throw new AppError('Card number must be 16 digits', 400);
    if (!/^\d{2}\/\d{2}$/.test(exp)) throw new AppError('Expiry must be MM/YY', 400);
    if (!/^\d{3}$/.test(cvv)) throw new AppError('CVV must be 3 digits', 400);
  } else if (method === 'NET_BANKING') {
    if (!String((req.body && req.body.bank) || '').trim()) {
      throw new AppError('Select a bank', 400);
    }
  }

  const transactionId = 'SIM-' + Math.random().toString(36).slice(2, 10).toUpperCase();
  apiSuccess(res, {
    transactionId,
    status: 'SUCCESS',
    note: 'Simulated payment - no real money moved.',
  });
});

// GET /api/payments/mine
const myPayments = asyncHandler(async (req, res) => {
  const payments = await paymentRepository.listByUser(req.user.user_id, {
    limit: Number(req.query.limit || 20),
  });
  apiSuccess(res, { payments });
});

module.exports = { getMethods, simulate, myPayments };