const jwt = require('jsonwebtoken');

/**
 * Signs a JWT token for a given user id and role.
 * @param {string} id   - MongoDB user _id
 * @param {string} role - 'admin' | 'customer'
 */
const generateToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

module.exports = generateToken;
