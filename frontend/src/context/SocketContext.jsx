import React, { createContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // In dev mode with Vite proxy, location.origin can be used or fallback
    const socketInstance = io(window.location.origin.replace(':5173', ':5000'), {
      transports: ['websocket', 'polling'],
    });

    socketInstance.on('connect', () => {
      setConnected(true);
      console.log('⚡ Socket.IO Connected to Server');
    });

    socketInstance.on('disconnect', () => {
      setConnected(false);
      console.log('🔌 Socket.IO Disconnected');
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
};
