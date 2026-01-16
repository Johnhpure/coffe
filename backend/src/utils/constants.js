// Order status enum
const OrderStatus = {
  CREATED: 0,      // Created, awaiting payment
  PAID: 1,         // Payment confirmed
  PREPARING: 2,    // Store preparing
  READY: 3,        // Ready for pickup
  COMPLETED: 4,    // User picked up
  CANCELED: 5,     // Canceled
  REFUNDED: 6,     // Refunded
};

// Order status labels
const OrderStatusLabel = {
  [OrderStatus.CREATED]: 'Awaiting Payment',
  [OrderStatus.PAID]: 'Paid',
  [OrderStatus.PREPARING]: 'Preparing',
  [OrderStatus.READY]: 'Ready for Pickup',
  [OrderStatus.COMPLETED]: 'Completed',
  [OrderStatus.CANCELED]: 'Canceled',
  [OrderStatus.REFUNDED]: 'Refunded',
};

// Payment status enum
const PayStatus = {
  UNPAID: 0,
  PAID: 1,
  REFUNDED: 2,
  FAILED: 3,
};

// Pickup type enum
const PickupType = {
  SELF_PICKUP: 1,    // Store self pickup
  IN_STORE: 2,       // In-store service
};

// Coupon rule type
const CouponRuleType = {
  FIXED: 1,          // Fixed amount discount
  PERCENTAGE: 2,     // Percentage discount
};

// Status enum (for generic enable/disable)
const Status = {
  DISABLED: 0,
  ENABLED: 1,
};

// User coupon status
const UserCouponStatus = {
  UNUSED: 0,
  USED: 1,
  EXPIRED: 2,
};

// Payment provider
const PaymentProvider = {
  WECHAT: 1,
};

module.exports = {
  OrderStatus,
  OrderStatusLabel,
  PayStatus,
  PickupType,
  CouponRuleType,
  Status,
  UserCouponStatus,
  PaymentProvider,
};
