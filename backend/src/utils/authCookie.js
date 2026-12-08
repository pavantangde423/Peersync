import jwt from 'jsonwebtoken';

export const AUTH_COOKIE_NAME = 'peersync_token';
const DEFAULT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Convert short duration strings (e.g., "7d", "24h", "30m") into milliseconds
 * so cookie expiration matches JWT expiration.
 */
export const parseDurationToMs = (duration = '7d') => {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const match = String(duration).trim().match(/^(\d+)([smhd])$/i);
  if (!match) return DEFAULT_MAX_AGE_MS;

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000
  };

  return value * multipliers[unit];
};

/**
 * Sign a JWT session token containing the authenticated user's ID.
 */
export const signAuthToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables.');
  }

  return jwt.sign({ userId: String(userId) }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

/**
 * Detect whether cookies must use Secure + SameSite=None for cross-origin HTTPS (Vercel <-> Render).
 */
const useCrossSiteCookieSettings = () =>
  process.env.NODE_ENV === 'production' ||
  Boolean(process.env.RENDER) ||
  (process.env.CLIENT_URL || '').trim().startsWith('https://');

/**
 * Store the signed JWT inside an HTTP-only cookie to prevent XSS token theft.
 */
export const setAuthCookie = (res, token) => {
  const crossSiteHttps = useCrossSiteCookieSettings();
  const maxAge = parseDurationToMs(process.env.JWT_EXPIRES_IN || '7d');

  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: crossSiteHttps,
    sameSite: crossSiteHttps ? 'none' : 'lax',
    maxAge,
    path: '/'
  });
};

/**
 * Clear the authentication session cookie on logout.
 */
export const clearAuthCookie = (res) => {
  const crossSiteHttps = useCrossSiteCookieSettings();

  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: crossSiteHttps,
    sameSite: crossSiteHttps ? 'none' : 'lax',
    path: '/'
  });
};

/**
 * Parse Cookie header into a key-value map without requiring external middleware.
 */
export const parseCookies = (cookieHeader = '') => {
  if (!cookieHeader) return {};

  return cookieHeader.split(';').reduce((acc, part) => {
    const eqIndex = part.indexOf('=');
    if (eqIndex === -1) return acc;

    const key = part.slice(0, eqIndex).trim();
    const rawVal = part.slice(eqIndex + 1).trim();
    if (!key) return acc;

    try {
      acc[key] = decodeURIComponent(rawVal);
    } catch {
      acc[key] = rawVal;
    }
    return acc;
  }, {});
};
