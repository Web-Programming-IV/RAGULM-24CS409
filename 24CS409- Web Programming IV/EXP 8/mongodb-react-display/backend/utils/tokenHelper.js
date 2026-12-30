const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT for an authenticated user.
 * @param {object} user - Mongoose User document
 * @param {boolean} rememberMe - Extends expiration when true
 */
const generateToken = (user, rememberMe = false) => {
  const expiresIn = rememberMe
    ? process.env.JWT_REMEMBER_EXPIRES_IN || '30d'
    : process.env.JWT_EXPIRES_IN || '1d';

  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      email: user.email
    },
    process.env.JWT_SECRET,
    { expiresIn }
  );
};

module.exports = { generateToken };
