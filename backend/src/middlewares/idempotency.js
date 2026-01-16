const { createError, ErrorCodes } = require('../utils/errors');

// Store for idempotency keys (in production, use Redis)
const idempotencyStore = new Map();
const IDEMPOTENCY_TTL = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Idempotency middleware
 * Prevents duplicate requests with same idempotency key
 */
const idempotency = () => async (ctx, next) => {
  const idempotencyKey = ctx.get('Idempotency-Key');

  // Only apply to POST/PUT/PATCH methods
  if (!['POST', 'PUT', 'PATCH'].includes(ctx.method)) {
    return next();
  }

  // If no idempotency key provided, proceed normally
  if (!idempotencyKey) {
    return next();
  }

  const cacheKey = `${ctx.state.userId || 'anonymous'}:${ctx.path}:${idempotencyKey}`;

  // Check if request was already processed
  const cached = idempotencyStore.get(cacheKey);
  if (cached) {
    // Return cached response
    ctx.status = cached.status;
    ctx.body = cached.body;
    ctx.set('X-Idempotency-Replay', 'true');
    return;
  }

  // Process request
  await next();

  // Cache successful response
  if (ctx.status >= 200 && ctx.status < 300) {
    idempotencyStore.set(cacheKey, {
      status: ctx.status,
      body: ctx.body,
      timestamp: Date.now(),
    });

    // Clean up old entries periodically
    setTimeout(() => {
      idempotencyStore.delete(cacheKey);
    }, IDEMPOTENCY_TTL);
  }
};

module.exports = idempotency;
