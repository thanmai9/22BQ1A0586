const express = require('express');
const router = express.Router();
const shorturlService = require('../services/shorturlService');

// Create short URL
router.post('/shorturls', (req, res) => {
  try {
    const { longUrl, validityMinutes = 30, customShortcode } = req.body;
    
    if (!longUrl) {
      return res.status(400).json({ error: 'longUrl is required' });
    }
    
    if (customShortcode && !/^[a-zA-Z0-9]+$/.test(customShortcode)) {
      return res.status(400).json({ error: 'Custom shortcode must be alphanumeric' });
    }
    
    const result = shorturlService.createShortUrl(longUrl, validityMinutes, customShortcode);
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Redirect to original URL
router.get('/:shortcode', (req, res) => {
  const { shortcode } = req.params;
  const urlData = shorturlService.getUrlByShortcode(shortcode);
  
  if (!urlData) {
    return res.status(404).json({ error: 'Short URL not found or expired' });
  }
  
  // Record click
  shorturlService.recordClick(
    shortcode, 
    req.get('referrer'), 
    req.ip
  );
  
  // Redirect to original URL
  res.redirect(302, urlData.longUrl);
});

// Get URL statistics
router.get('/shorturls/:shortcode', (req, res) => {
  const { shortcode } = req.params;
  const stats = shorturlService.getUrlStats(shortcode);
  
  if (!stats) {
    return res.status(404).json({ error: 'Short URL not found or expired' });
  }
  
  res.json(stats);
});

module.exports = router;