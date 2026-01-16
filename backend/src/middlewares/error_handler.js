const { AppError, ErrorCodes, createError } = require('../utils/errors');
const { logger } = require('./logger');

/**
 * Global error handler middleware
 */
const errorHandler = () => async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    // Log error
    logger.error('Error occurred', {
      requestId: ctx.state.requestId,
      error: {
        message: err.message,
        code: err.code,
        stack: err.stack,
      },
    });

    // Handle known operational errors
    if (err instanceof AppError) {
      ctx.status = err.statusCode;
      ctx.body = {
        success: false,
        error: {
          code: err.code,
          message: err.message,
          details: err.details,
        },
      };
      return;
    }

    // Handle Joi validation errors
    if (err.isJoi) {
      ctx.status = 400;
      ctx.body = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: err.details.map((d) => ({
            field: d.path.join('.'),
            message: d.message,
          })),
        },
      };
      return;
    }

    // Handle Sequelize errors
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
      ctx.status = 400;
      ctx.body = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Database validation failed',
          details: err.errors?.map((e) => ({
            field: e.path,
            message: e.message,
          })),
        },
      };
      return;
    }

    // Unknown errors - return generic message
    ctx.status = 500;
    ctx.body = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error',
      },
    };
  }
};

module.exports = errorHandler;
