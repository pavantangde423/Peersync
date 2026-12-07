import crypto from 'crypto';

let warnedMissingApiKey = false;

/**
 * Constant-time string comparison to prevent timing side-channel attacks.
 */
const safeEqual = (provided, expected) => {
  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
};

/**
 * Verify the x-api-key header against process.env.API_KEY.
 * Enforces strictly whenever API_KEY is configured or in production.
 */
export const verifyApiKey = (req, res, next) => {
  const expectedKey = process.env.API_KEY;

  if (!expectedKey) {
    if (process.env.NODE_ENV === 'production') {
      return res.status(500).json({
        success: false,
        message: 'Server configuration error: API_KEY is not set.'
      });
    }

    if (!warnedMissingApiKey) {
      warnedMissingApiKey = true;
      console.warn(
        'Warning: API_KEY is not set in backend/.env. Set API_KEY to enforce x-api-key protection.'
      );
    }
    return next();
  }

  const providedKey = req.get('x-api-key') || '';
  if (!providedKey || !safeEqual(providedKey, expectedKey)) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Missing or invalid API key.'
    });
  }

  return next();
};
