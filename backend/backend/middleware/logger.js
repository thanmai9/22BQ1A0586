const logger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const log = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      timestamp: new Date().toISOString(),
      duration: `${duration}ms`
    };
    console.log(JSON.stringify(log));
  });
  
  next();
};

module.exports = logger;