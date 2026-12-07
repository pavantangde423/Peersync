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
 * Validate an API key value against process.env.API_KEY.
 * Returns { valid: boolean, statusCode?: number, message?: string }.
 */
export const validateApiKeyValue = (providedKey = '') => {
  const expectedKey = process.env.API_KEY;

  if (!expectedKey) {
    if (process.env.NODE_ENV === 'production') {
      return {
        valid: false,
        statusCode: 500,
        message: 'Server configuration error: API_KEY is not set.'
      };
    }

    if (!warnedMissingApiKey) {
      warnedMissingApiKey = true;
      console.warn(
        'Warning: API_KEY is not set in backend/.env. Set API_KEY to enforce x-api-key protection.'
      );
    }
    return { valid: true };
  }

  if (!providedKey || !safeEqual(String(providedKey), expectedKey)) {
    return {
      valid: false,
      statusCode: 401,
      message: 'Unauthorized: Missing or invalid API key.'
    };
  }

  return { valid: true };
};

/**
 * Express middleware verifying the x-api-key header against process.env.API_KEY.
 */
export const verifyApiKey = (req, res, next) => {
  const result = validateApiKeyValue(req.get('x-api-key') || '');

  if (!result.valid) {
    return res.status(result.statusCode).json({
      success: false,
      message: result.message
    });
  }

  return next();
};
