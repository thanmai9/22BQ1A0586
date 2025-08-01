const axios = require("axios");

// Logging Service API URL
const LOGGING_API_URL = "http://20.244.56.144/evaluation-service/logs";

/**
 * Send log data to logging service
 * @param {string} stack - 'frontend' or 'backend'
 * @param {string} level - 'info', 'warn', 'error'
 * @param {string} packageName - Name of the package/module
 * @param {string} message - Log message
 */
const sendLog = async (stack, level, packageName, message) => {
  try {
    await axios.post(LOGGING_API_URL, {
      stack,
      level,
      package: packageName,
      message,
    });
  } catch (err) {
    console.error("Failed to send log:", err.message);
  }
};

// Request logger (for backend)
const requestLogger = (req, res, next) => {
  sendLog("backend", "info", "express", `Incoming ${req.method} ${req.url}`);
  next();
};

// Response logger
const responseLogger = (res) => {
  sendLog("backend", "info", "express", `Response status: ${res.statusCode}`);
};

// Error logger
const errorLogger = (err, req, res, next) => {
  sendLog("backend", "error", "express", err.message);
  res.status(500).json({ message: "Internal server error" });
};

module.exports = {
  sendLog,
  requestLogger,
  responseLogger,
  errorLogger,
};
