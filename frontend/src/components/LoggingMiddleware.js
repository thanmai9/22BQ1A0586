const logAction = (action, data) => {
  const logEntry = {
    timestamp: new Date().toISOString(),
    action,
    data
  };
  console.log(JSON.stringify(logEntry));
};

const apiLogger = (config) => {
  logAction('API_REQUEST', {
    url: config.url,
    method: config.method,
    data: config.data
  });
  return config;
};

const responseLogger = (response) => {
  logAction('API_RESPONSE', {
    url: response.config.url,
    status: response.status,
    data: response.data
  });
  return response;
};

const errorLogger = (error) => {
  logAction('API_ERROR', {
    url: error.config?.url,
    status: error.response?.status,
    message: error.message
  });
  return Promise.reject(error);
};

export { apiLogger, responseLogger, errorLogger, logAction };