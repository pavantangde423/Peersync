import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { verifyApiKey } from './middleware/apiKeyMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import matchingRoutes from './routes/matchingRoutes.js';
import connectionRoutes from './routes/connectionRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

const app = express();

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key']
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

/**
 * Health check endpoint to verify API availability and MongoDB connection state.
 */
app.get('/api/health', (_req, res) => {
  const readyStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  res.status(200).json({
    success: true,
    service: 'PeerSync API',
    database: readyStates[mongoose.connection.readyState] || 'unknown'
  });
});

// Module A: Student Authentication (API Key + HTTP-only JWT Cookie)
app.use('/api/auth', verifyApiKey, authRoutes);

// Module B: Student Profile
app.use('/api/profile', verifyApiKey, profileRoutes);

// Module D: Intelligent Peer Matching & Browse Profiles
app.use('/api/matches', verifyApiKey, matchingRoutes);

// Module E: Connection Requests
app.use('/api/connections', verifyApiKey, connectionRoutes);

// Module F: Real-Time Chat (Accepted Connections Only)
app.use('/api/chat', verifyApiKey, chatRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
