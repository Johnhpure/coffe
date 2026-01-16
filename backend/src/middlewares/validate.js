const Joi = require('joi');
const { createError, ErrorCodes } = require('../utils/errors');

/**
 * Validation middleware factory
 * @param {Object} schema - Joi schema object with body, query, params
 */
const validate = (schema) => async (ctx, next) => {
  const errors = [];

  // Validate body
  if (schema.body) {
    const { error, value } = schema.body.validate(ctx.request.body, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      errors.push(...error.details.map((d) => ({
        location: 'body',
        field: d.path.join('.'),
        message: d.message,
      })));
    } else {
      ctx.request.body = value;
    }
  }

  // Validate query
  if (schema.query) {
    const { error, value } = schema.query.validate(ctx.query, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      errors.push(...error.details.map((d) => ({
        location: 'query',
        field: d.path.join('.'),
        message: d.message,
      })));
    } else {
      ctx.query = value;
    }
  }

  // Validate params
  if (schema.params) {
    const { error, value } = schema.params.validate(ctx.params, {
      abortEarly: false,
      stripUnknown: true,
    });
    if (error) {
      errors.push(...error.details.map((d) => ({
        location: 'params',
        field: d.path.join('.'),
        message: d.message,
      })));
    } else {
      ctx.params = value;
    }
  }

  if (errors.length > 0) {
    throw createError(ErrorCodes.VALIDATION_ERROR, errors);
  }

  return next();
};

// Common validation schemas
const schemas = {
  id: Joi.number().integer().positive().required(),
  pagination: Joi.object({
    page: Joi.number().integer().min(1).default(1),
    pageSize: Joi.number().integer().min(1).max(100).default(20),
  }),
};

module.exports = {
  validate,
  schemas,
  Joi,
};
