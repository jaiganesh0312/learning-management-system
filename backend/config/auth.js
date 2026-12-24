require('dotenv').config();

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is not set. Add a long random value to backend/.env');
}

module.exports = { JWT_SECRET: process.env.JWT_SECRET };
