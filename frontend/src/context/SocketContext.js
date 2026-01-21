import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      // Initialize socket connection
      const newSocket = io();
      
      newSocket.on('connect', () => {
        console.log('Socket connected:', newSocket.id);
        setIsConnected(true);
        
        // Join user's personal room for notifications
        newSocket.emit('join', { userId: user.id });
      });

      newSocket.on('disconnect', () => {
        console.log('Socket disconnected');
        setIsConnected(false);
      });

      // Listen for notifications
      newSocket.on('notification', (notification) => {
        setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10
        
        // Show browser notification if permission granted
        if (Notification.permission === 'granted') {
          new Notification('TaskFlow', {
            body: notification.message,
            icon: '/favicon.ico'
          });
        }
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
        setSocket(null);
        setIsConnected(false);
      };
    }
  }, [user]);

  // Request notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const joinTaskRoom = (taskId) => {
    if (socket) {
      socket.emit('join:task', taskId);
    }
  };

  const leaveTaskRoom = (taskId) => {
    if (socket) {
      socket.emit('leave:task', taskId);
    }
  };

  const sendChatMessage = (taskId, message) => {
    if (socket && user) {
      const data = {
        taskId,
        from: user.name,
        message,
        timestamp: new Date().toISOString()
      };
      socket.emit('chat:message', data);
      return data;
    }
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const removeNotification = (index) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <SocketContext.Provider value={{
      socket,
      isConnected,
      notifications,
      joinTaskRoom,
      leaveTaskRoom,
      sendChatMessage,
      clearNotifications,
      removeNotification
    }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};