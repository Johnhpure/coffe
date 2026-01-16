const Koa = require('koa');
const Router = require('koa-router');
const bodyParser = require('koa-bodyparser');
const cors = require('@koa/cors');

const config = require('./config/env');
const sequelize = require('./config/database');
const errorHandler = require('./middlewares/error_handler');
const { requestLogger, logger } = require('./middlewares/logger');
const idempotency = require('./middlewares/idempotency');
const routes = require('./routes');
const { router: adminAuthRouter } = require('./routes/admin.auth');
const adminRoutes = require('./routes/admin.routes');

const app = new Koa();

// Trust proxy
app.proxy = true;

// Middlewares
app.use(cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Request-ID', 'Idempotency-Key'],
  exposeHeaders: ['X-Request-ID', 'X-Idempotency-Replay'],
}));

app.use(bodyParser({
  enableTypes: ['json', 'form', 'text'],
  jsonLimit: '10mb',
}));

app.use(requestLogger());
app.use(errorHandler());
app.use(idempotency());

// Routes
app.use(routes.routes());
app.use(routes.allowedMethods());

// Admin Routes
app.use(adminAuthRouter.routes());
app.use(adminAuthRouter.allowedMethods());
app.use(adminRoutes.routes());
app.use(adminRoutes.allowedMethods());

// Health check
const healthRouter = new Router();
healthRouter.get('/health', async (ctx) => {
  ctx.body = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.nodeEnv,
  };
});
app.use(healthRouter.routes());

// Database connection and server start
const startServer = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connection established successfully');

    // Sync models (development only)
    if (config.nodeEnv === 'development') {
      // await sequelize.sync({ alter: true });
      // logger.info('Database models synced');
    }

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal) => {
      logger.info(`${signal} received, shutting down gracefully`);
      server.close(async () => {
        await sequelize.close();
        logger.info('Database connection closed');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

startServer();

module.exports = app;
