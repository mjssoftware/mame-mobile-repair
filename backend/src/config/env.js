const dotenv = require('dotenv');
const logger = require('./logger');

dotenv.config();

const requiredEnvVars = [
  'PORT',
  'NODE_ENV',
  'JWT_SECRET',
  'CORS_ORIGIN'
];

const validateEnv = () => {
  const missing = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missing.length > 0) {
    logger.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
  
  // Set defaults for optional vars
  process.env.PORT = process.env.PORT || 5000;
  process.env.NODE_ENV = process.env.NODE_ENV || 'development';
  process.env.API_VERSION = process.env.API_VERSION || 'v1';
  
  logger.info(`Environment: ${process.env.NODE_ENV}`);
  logger.info(`Port: ${process.env.PORT}`);
};

validateEnv();

module.exports = {
  PORT: process.env.PORT,
  NODE_ENV: process.env.NODE_ENV,
  JWT_SECRET: process.env.JWT_SECRET,
  CORS_ORIGIN: process.env.CORS_ORIGIN,
  API_VERSION: process.env.API_VERSION,
  LOG_LEVEL: process.env.LOG_LEVEL || 'info'
};