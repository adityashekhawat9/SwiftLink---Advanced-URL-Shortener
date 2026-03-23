const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').default;
const redisClient = require('../config/redis');

// Max 10 requests per minute per IP
const shortenLimiter = rateLimit({
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: {
    success: false,
    message: 'Too many URL shorten requests from this IP, please try again after a minute'
  },
  standardHeaders: true, 
  legacyHeaders: false,
});

module.exports = {
  shortenLimiter
};
