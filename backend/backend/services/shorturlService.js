const generateShortcode = require('../utils/generateShortcode');

// In-memory storage
const urlStore = {};
const clickStore = {};

const createShortUrl = (longUrl, validityMinutes, customShortcode) => {
  const shortcode = customShortcode || generateShortcode();
  
  if (urlStore[shortcode]) {
    throw new Error('Shortcode already exists');
  }
  
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + validityMinutes * 60000);
  
  urlStore[shortcode] = {
    longUrl,
    shortcode,
    createdAt,
    expiresAt,
    clickCount: 0
  };
  
  clickStore[shortcode] = [];
  
  return {
    shortUrl: `http://localhost:3001/${shortcode}`,
    shortcode,
    expiresAt
  };
};

const getUrlByShortcode = (shortcode) => {
  const urlData = urlStore[shortcode];
  
  if (!urlData) {
    return null;
  }
  
  if (new Date() > urlData.expiresAt) {
    delete urlStore[shortcode];
    delete clickStore[shortcode];
    return null;
  }
  
  return urlData;
};

const recordClick = (shortcode, referrer, ip) => {
  if (!clickStore[shortcode]) return;
  
  clickStore[shortcode].push({
    timestamp: new Date(),
    referrer: referrer || 'Direct',
    ip
  });
  
  urlStore[shortcode].clickCount++;
};

const getUrlStats = (shortcode) => {
  const urlData = urlStore[shortcode];
  const clicks = clickStore[shortcode] || [];
  
  if (!urlData) return null;
  
  return {
    longUrl: urlData.longUrl,
    createdAt: urlData.createdAt,
    expiresAt: urlData.expiresAt,
    clickCount: urlData.clickCount,
    clicks
  };
};

module.exports = {
  createShortUrl,
  getUrlByShortcode,
  recordClick,
  getUrlStats
};