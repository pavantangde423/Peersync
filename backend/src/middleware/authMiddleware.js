import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AUTH_COOKIE_NAME, parseCookies } from '../utils/authCookie.js';

/**
 * Protect routes by verifying the JWT stored in the HTTP-only session cookie
 * (with Authorization Bearer header supported as a fallback).
 */
export const protect = async (req, res, next) => {
  try {
    const cookies = parseCookies(req.headers.cookie);
    let token = cookies[AUTH_COOKIE_NAME];

    if (!token) {
      const authHeader = req.get('authorization') || '';
      if (authHeader.startsWith('Bearer ')) {
        token = authHeader.slice(7).trim();
      }
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.'
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: 'Server configuration error: JWT_SECRET is not set.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Session invalid: user account not found.'
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === 'TokenExpiredError'
          ? 'Session expired. Please log in again.'
          : 'Invalid authentication token.'
    });
  }
};
