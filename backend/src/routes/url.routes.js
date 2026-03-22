const express = require('express');
const {
  createShortUrl,
  redirectUrl,
  getAnalytics,
  deleteUrl
} = require('../controllers/url.controller');
const { shortenLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

router.post('/api/shorten', shortenLimiter, createShortUrl);
router.get('/:code', redirectUrl);
router.get('/api/:code/analytics', getAnalytics);
router.delete('/api/:code', deleteUrl);

module.exports = router;
