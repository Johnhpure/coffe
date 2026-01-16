const crypto = require('crypto');

// Generate order number
const generateOrderNo = () => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD${timestamp}${random}`;
};

// Generate payment out_trade_no
const generateOutTradeNo = () => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `PAY${timestamp}${random}`;
};

// Generate coupon code
const generateCouponCode = () => {
  return crypto.randomBytes(8).toString('hex').toUpperCase();
};

// Generate idempotency key
const generateIdempotencyKey = () => {
  return crypto.randomUUID();
};

// MD5 hash
const md5 = (str) => {
  return crypto.createHash('md5').update(str).digest('hex');
};

// SHA256 hash
const sha256 = (str) => {
  return crypto.createHash('sha256').update(str).digest('hex');
};

module.exports = {
  generateOrderNo,
  generateOutTradeNo,
  generateCouponCode,
  generateIdempotencyKey,
  md5,
  sha256,
};
