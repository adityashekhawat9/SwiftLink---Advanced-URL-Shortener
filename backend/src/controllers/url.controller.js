const asyncHandler = require('express-async-handler');
const { nanoid } = require('nanoid');
const Url = require('../models/Url');
const Click = require('../models/Click');
const redisClient = require('../config/redis');
const geoip = require('geoip-lite');
const useragent = require('useragent');

// @desc    Create short URL
// @route   POST /api/shorten
const createShortUrl = asyncHandler(async (req, res) => {
  const { originalUrl, expiresAt } = req.body;

  if (!originalUrl) {
    res.status(400);
    throw new Error('Please provide an original URL');
  }

  // Basic URL validation
  try {
    new URL(originalUrl);
  } catch (err) {
    res.status(400);
    throw new Error('Invalid URL format');
  }

  const shortCode = nanoid(8);
  
  const url = await Url.create({
    originalUrl,
    shortCode,
    expiresAt: expiresAt ? new Date(expiresAt) : null,
  });

  res.status(201).json({
    success: true,
    data: {
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      shortUrl: `${req.protocol}://${req.get('host')}/${url.shortCode}`,
      expiresAt: url.expiresAt
    }
  });
});

// @desc    Redirect to original URL
// @route   GET /:code
const redirectUrl = asyncHandler(async (req, res) => {
  const { code } = req.params;

  // 1. Check Redis Cache
  const cachedUrl = await redisClient.get(`url:${code}`);
  
  if (cachedUrl) {
    // Optionally parse expiry from cache if stored as JSON, 
    // for simplicity, simple string cache is just the originalUrl.
    const urlData = JSON.parse(cachedUrl);
    
    if (urlData.expiresAt && new Date() > new Date(urlData.expiresAt)) {
      res.status(410); // Gone
      throw new Error('This short URL has expired');
    }

    logClickAsync(req, code); // Track click asynchronously
    return res.redirect(urlData.originalUrl);
  }

  // 2. Fallback to DB
  const url = await Url.findOne({ shortCode: code });

  if (!url) {
    res.status(404);
    throw new Error('Short URL not found');
  }

  if (url.expiresAt && new Date() > url.expiresAt) {
    res.status(410);
    throw new Error('This short URL has expired');
  }

  // Cache in Redis for 1 hour
  await redisClient.setex(`url:${code}`, 3600, JSON.stringify({
    originalUrl: url.originalUrl,
    expiresAt: url.expiresAt
  }));

  logClickAsync(req, code); // Track click asynchronously
  res.redirect(url.originalUrl);
});

// @desc    Get Analytics
// @route   GET /api/:code/analytics
const getAnalytics = asyncHandler(async (req, res) => {
  const { code } = req.params;

  const url = await Url.findOne({ shortCode: code });
  if (!url) {
    res.status(404);
    throw new Error('Short URL not found');
  }

  const clicks = await Click.find({ shortCode: code }).sort({ clickedAt: -1 });
  
  // Aggregate stats
  const totalClicks = clicks.length;
  
  // Group by country
  const clicksByCountry = clicks.reduce((acc, click) => {
    acc[click.country] = (acc[click.country] || 0) + 1;
    return acc;
  }, {});

  // Clicks per day
  const clicksPerDay = clicks.reduce((acc, click) => {
    const date = click.clickedAt.toISOString().split('T')[0];
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    data: {
      totalClicks,
      clicksByCountry,
      clicksPerDay,
      recentClicks: clicks.slice(0, 50) // Return last 50 clicks raw
    }
  });
});

// @desc    Delete short URL
// @route   DELETE /api/:code
const deleteUrl = asyncHandler(async (req, res) => {
  const { code } = req.params;

  const url = await Url.findOneAndDelete({ shortCode: code });
  if (!url) {
    res.status(404);
    throw new Error('Short URL not found');
  }

  // Remove from cache
  await redisClient.del(`url:${code}`);
  
  // Optionally delete clicks
  await Click.deleteMany({ shortCode: code });

  res.status(200).json({
    success: true,
    message: 'URL deleted successfully',
  });
});

// Helper for Background Analytics logging
const logClickAsync = (req, code) => {
  setImmediate(async () => {
    try {
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const agentString = req.headers['user-agent'];
      const agent = useragent.parse(agentString);
      
      let country = 'unknown';
      let city = 'unknown';
      
      if (ip && ip !== '::1' && ip !== '127.0.0.1') {
        const geo = geoip.lookup(ip);
        if (geo) {
          country = geo.country || 'unknown';
          city = geo.city || 'unknown';
        }
      }

      await Click.create({
        shortCode: code,
        ip,
        userAgent: agentString,
        country,
        city,
        browser: agent.family,
        os: agent.os.family,
        device: agent.device.family
      });
    } catch (error) {
      console.error('Error logging click:', error);
    }
  });
};

module.exports = {
  createShortUrl,
  redirectUrl,
  getAnalytics,
  deleteUrl
};
