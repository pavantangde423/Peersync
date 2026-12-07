import User from '../models/User.js';
import {
  clearAuthCookie,
  setAuthCookie,
  signAuthToken
} from '../utils/authCookie.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

/**
 * Issue a signed JWT session and store it in an HTTP-only cookie.
 */
const issueSession = (res, user) => {
  const token = signAuthToken(user._id);
  setAuthCookie(res, token);
};

/**
 * @desc    Register a new student account and start a cookie-backed JWT session
 * @route   POST /api/auth/register
 * @access  Public (API Key protected)
 */
export const registerUser = async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email =
      typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    const user = await User.create({ name, email, password });
    issueSession(res, user);

    return res.status(201).json({
      success: true,
      message: 'Student account registered successfully.',
      user: user.toJSON()
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Authenticate student credentials and set HTTP-only JWT session cookie
 * @route   POST /api/auth/login
 * @access  Public (API Key protected)
 */
export const loginUser = async (req, res, next) => {
  try {
    const email =
      typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const lastLoginAt = new Date();
    await User.updateOne({ _id: user._id }, { $set: { lastLoginAt } });
    user.lastLoginAt = lastLoginAt;

    issueSession(res, user);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: user.toJSON()
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Clear the HTTP-only JWT session cookie
 * @route   POST /api/auth/logout
 * @access  Public (API Key protected)
 */
export const logoutUser = (_req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
};

/**
 * @desc    Get the currently authenticated student's account info
 * @route   GET /api/auth/me
 * @access  Private (JWT cookie + API Key)
 */
export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user
  });
};
