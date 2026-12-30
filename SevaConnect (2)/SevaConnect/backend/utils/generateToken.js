const jwt = require("jsonwebtoken");

// Generates a signed JWT containing the user's id.
// Keep the payload minimal - fetch fresh user data from the DB when needed.
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

module.exports = generateToken;
