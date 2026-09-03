const jwt = require('jsonwebtoken');

/**
 * Signs a JWT containing the user's id and role.
 * Role is embedded so downstream middleware can authorize requests
 * without hitting the database on every call.
 */
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

module.exports = generateToken;
