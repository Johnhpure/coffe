/**
 * Database migration script
 * Creates all tables with proper structure
 */

require('dotenv').config();
const { sequelize } = require('../src/models');
const { logger } = require('../src/middlewares/logger');

const migrate = async () => {
  try {
    logger.info('Starting database migration...');

    // Sync all models (create tables)
    await sequelize.sync({ force: false, alter: true });

    logger.info('Database migration completed successfully');
    process.exit(0);
  } catch (error) {
    logger.error('Migration failed', { error: error.message, stack: error.stack });
    process.exit(1);
  }
};

migrate();
