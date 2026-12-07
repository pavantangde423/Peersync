import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext.jsx';

const SocketContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
const API_KEY = import.meta.env.VITE_API_KEY || '';

/**
 * Manages the authenticated Socket.IO client connection lifecycle.
 */
export function SocketProvider({ children }) {
  const { isAuthenticated, user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setSocket(null);
      setIsConnected(false);
      return undefined;
    }

    const client = io(SOCKET_URL, {
      withCredentials: true,
      auth: {
        ...(API_KEY ? { apiKey: API_KEY } : {})
      },
      transports: ['websocket', 'polling']
    });

    client.on('connect', () => setIsConnected(true));
    client.on('disconnect', () => setIsConnected(false));

    setSocket(client);

    return () => {
      client.disconnect();
      setSocket(null);
      setIsConnected(false);
    };
  }, [isAuthenticated, user]);

  const value = useMemo(
    () => ({
      socket,
      isConnected
    }),
    [socket, isConnected]
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocket() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used inside a SocketProvider.');
  }
  return context;
}
