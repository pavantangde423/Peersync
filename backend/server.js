import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import app from './src/app.js';
import { corsOptions } from './src/config/corsConfig.js';
import { connectDB } from './src/config/db.js';
import { initializeChatSocket } from './src/sockets/chatSocket.js';

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

export const io = new Server(server, {
  cors: corsOptions
});

app.set('io', io);
initializeChatSocket(io);

/**
 * Bootstrap MongoDB connection before accepting incoming HTTP/WebSocket traffic.
 */
const startServer = async () => {
  try {
    await connectDB();

    server.listen(PORT, () => {
      console.log(`PeerSync backend running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
