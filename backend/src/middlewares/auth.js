const jwt = require('jsonwebtoken');
const config = require('../config/env');
const { createError, ErrorCodes } = require('../utils/errors');

/**
 * JWT Authentication middleware
 * Extracts and verifies JWT token from Authorization header
 */
const auth = (options = { required: true }) => async (ctx, next) => {
  const authHeader = ctx.get('Authorization');

  if (!authHeader) {
    if (options.required) {
      throw createError(ErrorCodes.UNAUTHORIZED);
    }
    return next();
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    throw createError(ErrorCodes.INVALID_TOKEN, null, 'Invalid authorization header format');
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    ctx.state.user = decoded;
    ctx.state.userId = decoded.userId;
  } catch (err) {
    if (options.required) {
      if (err.name === 'TokenExpiredError') {
        throw createError(ErrorCodes.INVALID_TOKEN, null, 'Token has expired');
      }
      throw createError(ErrorCodes.INVALID_TOKEN);
    }
  }

  return next();
};

/**
 * Generate JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

/**
 * Verify JWT token
 */
const verifyToken = (token) => {
  return jwt.verify(token, config.jwt.secret);
};

module.exports = {
  auth,
  generateToken,
  verifyToken,
};
