const { nanoid } = require('nanoid');

const generateShortcode = () => {
  return nanoid(8); // 8-character unique ID
};

module.exports = generateShortcode;