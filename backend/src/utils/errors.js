// Error codes and helper classes

class AppError extends Error {
  constructor(message, code = 'INTERNAL_ERROR', statusCode = 500, details = null) {
    super(message);
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

// Predefined errors
const ErrorCodes = {
  // Auth errors (1xxx)
  UNAUTHORIZED: { code: 'UNAUTHORIZED', message: 'Authentication required', statusCode: 401 },
  INVALID_TOKEN: { code: 'INVALID_TOKEN', message: 'Invalid or expired token', statusCode: 401 },
  FORBIDDEN: { code: 'FORBIDDEN', message: 'Permission denied', statusCode: 403 },

  // Validation errors (2xxx)
  VALIDATION_ERROR: { code: 'VALIDATION_ERROR', message: 'Validation failed', statusCode: 400 },
  INVALID_PARAMS: { code: 'INVALID_PARAMS', message: 'Invalid parameters', statusCode: 400 },

  // Resource errors (3xxx)
  NOT_FOUND: { code: 'NOT_FOUND', message: 'Resource not found', statusCode: 404 },
  USER_NOT_FOUND: { code: 'USER_NOT_FOUND', message: 'User not found', statusCode: 404 },
  STORE_NOT_FOUND: { code: 'STORE_NOT_FOUND', message: 'Store not found', statusCode: 404 },
  PRODUCT_NOT_FOUND: { code: 'PRODUCT_NOT_FOUND', message: 'Product not found', statusCode: 404 },
  ORDER_NOT_FOUND: { code: 'ORDER_NOT_FOUND', message: 'Order not found', statusCode: 404 },
  COUPON_NOT_FOUND: { code: 'COUPON_NOT_FOUND', message: 'Coupon not found', statusCode: 404 },

  // Business errors (4xxx)
  INSUFFICIENT_STOCK: { code: 'INSUFFICIENT_STOCK', message: 'Insufficient stock', statusCode: 400 },
  ORDER_ALREADY_PAID: { code: 'ORDER_ALREADY_PAID', message: 'Order already paid', statusCode: 400 },
  ORDER_CANNOT_CANCEL: { code: 'ORDER_CANNOT_CANCEL', message: 'Order cannot be canceled', statusCode: 400 },
  COUPON_EXPIRED: { code: 'COUPON_EXPIRED', message: 'Coupon has expired', statusCode: 400 },
  COUPON_ALREADY_USED: { code: 'COUPON_ALREADY_USED', message: 'Coupon already used', statusCode: 400 },
  COUPON_NOT_APPLICABLE: { code: 'COUPON_NOT_APPLICABLE', message: 'Coupon not applicable', statusCode: 400 },

  // Payment errors (5xxx)
  PAYMENT_FAILED: { code: 'PAYMENT_FAILED', message: 'Payment failed', statusCode: 400 },
  PAYMENT_VERIFY_FAILED: { code: 'PAYMENT_VERIFY_FAILED', message: 'Payment verification failed', statusCode: 400 },
  REFUND_FAILED: { code: 'REFUND_FAILED', message: 'Refund failed', statusCode: 400 },

  // Server errors (9xxx)
  INTERNAL_ERROR: { code: 'INTERNAL_ERROR', message: 'Internal server error', statusCode: 500 },
  DATABASE_ERROR: { code: 'DATABASE_ERROR', message: 'Database error', statusCode: 500 },
};

// Factory function to create errors
const createError = (errorDef, details = null, customMessage = null) => {
  return new AppError(
    customMessage || errorDef.message,
    errorDef.code,
    errorDef.statusCode,
    details
  );
};

module.exports = {
  AppError,
  ErrorCodes,
  createError,
};
