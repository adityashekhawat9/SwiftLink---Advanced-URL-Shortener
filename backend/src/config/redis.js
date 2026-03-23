const Redis = require('ioredis');
const logger = require('../utils/logger');

const redisClient = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379');

redisClient.on('connect', () => {
  logger.info('Redis Connected Successfully');
});

redisClient.on('error', (err) => {
  logger.error(`Redis connection error: ${err}`);
});

module.exports = redisClient;
