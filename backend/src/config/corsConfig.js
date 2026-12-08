const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'https://peersync-eight.vercel.app'
];

const normalizeOrigin = (url = '') => url.trim().replace(/\/+$/, '');

/**
 * Build normalized list of allowed CORS origins from CLIENT_URL (comma-separated)
 * plus PeerSync's known local and Vercel frontend origins.
 */
export const getAllowedOrigins = () => {
  const configured = (process.env.CLIENT_URL || '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  return [...new Set([...configured, ...DEFAULT_ORIGINS])];
};

/**
 * Shared CORS options for Express REST endpoints and Socket.IO handshakes.
 */
export const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser requests (curl, server health checks, Postman) without Origin header
    if (!origin) return callback(null, true);

    const normalized = normalizeOrigin(origin);
    if (getAllowedOrigins().includes(normalized)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
};
