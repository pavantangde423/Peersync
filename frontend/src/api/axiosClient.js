import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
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
    return 'Unable to reach the PeerSync backend server. Make sure it is running on port 5000.';
  }
  return error?.message || fallbackMessage;
};

export default axiosClient;
