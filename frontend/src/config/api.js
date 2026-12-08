const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
  .trim()
  .replace(/\/+$/, '');

// Root backend URL (without trailing /api) so callers can use `${API_URL}/api/...`
const API_URL = rawApiUrl.endsWith('/api')
  ? rawApiUrl.slice(0, -4)
  : rawApiUrl;

export const API_BASE_URL = `${API_URL}/api`;

export const SOCKET_URL = (import.meta.env.VITE_SOCKET_URL || API_URL)
  .trim()
  .replace(/\/+$/, '');

export default API_URL;
