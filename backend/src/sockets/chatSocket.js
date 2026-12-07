import jwt from 'jsonwebtoken';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { validateApiKeyValue } from '../middleware/apiKeyMiddleware.js';
import { AUTH_COOKIE_NAME, parseCookies } from '../utils/authCookie.js';
import { areUsersConnected, getChatRoomName } from '../utils/connectionGuard.js';

/**
 * Initialize Socket.IO with JWT cookie authentication and strict accepted-connection gating.
 */
export const initializeChatSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const apiKeyResult = validateApiKeyValue(
        socket.handshake.auth?.apiKey ||
          socket.request.headers['x-api-key'] ||
          ''
      );
      if (!apiKeyResult.valid) {
        return next(new Error(apiKeyResult.message));
      }

      const cookies = parseCookies(socket.request.headers.cookie || '');
      const token =
        cookies[AUTH_COOKIE_NAME] || socket.handshake.auth?.token || '';

      if (!token || !process.env.JWT_SECRET) {
        return next(new Error('Authentication required for real-time chat.'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.userId).select('-password');

      if (!user) {
        return next(new Error('User session invalid.'));
      }

      socket.user = user;
      return next();
    } catch {
      return next(new Error('Invalid or expired session for real-time chat.'));
    }
  });

  io.on('connection', (socket) => {
    const myId = String(socket.user._id);
    socket.join(`user:${myId}`);

    socket.on('join_chat', async ({ partnerId } = {}, callback) => {
      try {
        const connected = await areUsersConnected(myId, partnerId);
        if (!connected) {
          const errorMsg =
            'Chat is locked until the connection request is accepted.';
          socket.emit('chat_error', { message: errorMsg });
          if (typeof callback === 'function') {
            callback({ ok: false, message: errorMsg });
          }
          return;
        }

        const roomName = getChatRoomName(myId, partnerId);
        await socket.join(roomName);
        if (typeof callback === 'function') {
          callback({ ok: true, room: roomName });
        }
      } catch {
        if (typeof callback === 'function') {
          callback({ ok: false, message: 'Unable to join chat room.' });
        }
      }
    });

    socket.on('send_message', async ({ partnerId, content } = {}, callback) => {
      try {
        const trimmed = typeof content === 'string' ? content.trim() : '';
        if (!trimmed) {
          if (typeof callback === 'function') {
            callback({ ok: false, message: 'Message cannot be empty.' });
          }
          return;
        }

        const connected = await areUsersConnected(myId, partnerId);
        if (!connected) {
          const errorMsg =
            'Chat is locked. Only accepted connections can send messages.';
          socket.emit('chat_error', { message: errorMsg });
          if (typeof callback === 'function') {
            callback({ ok: false, message: errorMsg });
          }
          return;
        }

        const savedMessage = await Message.create({
          sender: myId,
          receiver: partnerId,
          content: trimmed
        });

        const payload = savedMessage.toJSON();
        const roomName = getChatRoomName(myId, partnerId);

        io.to(roomName).emit('receive_message', payload);
        io.to(`user:${String(partnerId)}`).emit('conversation_updated', payload);
        io.to(`user:${myId}`).emit('conversation_updated', payload);

        if (typeof callback === 'function') {
          callback({ ok: true, message: payload });
        }
      } catch {
        if (typeof callback === 'function') {
          callback({ ok: false, message: 'Failed to send message.' });
        }
      }
    });
  });
};
