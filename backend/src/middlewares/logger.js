const winston = require('winston');
const config = require('../config/env');

// Create logger instance
const logger = winston.createLogger({
  level: config.nodeEnv === 'development' ? 'debug' : 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'coffee-shop-api' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

// Koa middleware for request logging
const requestLogger = () => async (ctx, next) => {
  const start = Date.now();
  const requestId = ctx.get('X-Request-ID') || require('uuid').v4();
  ctx.state.requestId = requestId;
  ctx.set('X-Request-ID', requestId);

  try {
    await next();
  } finally {
    const ms = Date.now() - start;
    const logData = {
      requestId,
      method: ctx.method,
      url: ctx.url,
      status: ctx.status,
      duration: `${ms}ms`,
      ip: ctx.ip,
      userAgent: ctx.get('User-Agent'),
    };

    if (ctx.status >= 400) {
      logger.warn('Request completed with error', logData);
    } else {
      logger.info('Request completed', logData);
    }
  }
};

module.exports = {
  logger,
  requestLogger,
};
