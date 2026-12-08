import axios from 'axios';
import { API_BASE_URL } from '../config/api.js';

const API_KEY = import.meta.env.VITE_API_KEY;

/**
 * Shared Axios instance configured for HTTP-only JWT cookie sessions
 * and PeerSync API key authentication.
 */
const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    ...(API_KEY ? { 'x-api-key': API_KEY } : {})
  }
});

/**
 * Extract a user-friendly error message from an Axios error response.
 */
export const getApiErrorMessage = (error, fallbackMessage = 'Something went wrong.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the PeerSync backend server. Please try again in a moment.';
  }
  return error?.message || fallbackMessage;
};

export default axiosClient;
