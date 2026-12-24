const { rateLimit, ipKeyGenerator } = require('express-rate-limit');

const limiter = (options) => rateLimit({
  windowMs: 15 * 60 * 1000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please wait a few minutes and try again.' },
  ...options,
});

const email = (req) => String(req.body?.email || '').trim().toLowerCase();

// Counters live in memory: they reset on restart and are per server instance
module.exports = {
  perIp: limiter({ limit: 100, skipSuccessfulRequests: true }),
  login: limiter({
    limit: 10,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}:${email(req)}`,
  }),
  // Keyed by account only, so changing IP does not give more OTP guesses
  otp: limiter({ limit: 5, skipSuccessfulRequests: true, keyGenerator: email }),
  // Every request counts, to stop a mailbox being flooded
  resend: limiter({ limit: 3, keyGenerator: email }),
  register: limiter({ windowMs: 60 * 60 * 1000, limit: 20 }),
};
