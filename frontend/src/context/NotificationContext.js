import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSocket } from './SocketContext';
import { AuthContext } from './AuthContext';

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { socket } = useSocket();
  const { user } = useContext(AuthContext);

  // Load notifications from localStorage on mount
  useEffect(() => {
    if (user) {
      const saved = localStorage.getItem(`notifications_${user._id}`);
      if (saved) {
        const parsedNotifications = JSON.parse(saved);
        setNotifications(parsedNotifications);
        setUnreadCount(parsedNotifications.filter(n => !n.read).length);
      }
    }
  }, [user]);

  // Listen for real-time notifications
  useEffect(() => {
    if (socket && user) {
      socket.on('notification', (notification) => {
        const newNotification = {
          id: Date.now(),
          ...notification,
          read: false,
          timestamp: new Date().toISOString()
        };
        
        setNotifications(prev => {
          const updated = [newNotification, ...prev].slice(0, 50); // Keep only 50 latest
          localStorage.setItem(`notifications_${user._id}`, JSON.stringify(updated));
          return updated;
        });
        
        setUnreadCount(prev => prev + 1);
      });

      return () => {
        socket.off('notification');
      };
    }
  }, [socket, user]);

  const markAsRead = (notificationId) => {
    setNotifications(prev => {
      const updated = prev.map(n => 
        n.id === notificationId ? { ...n, read: true } : n
      );
      if (user) {
        localStorage.setItem(`notifications_${user._id}`, JSON.stringify(updated));
      }
      return updated;
    });
    setUnreadCount(prev => Math.max(0, prev - 1));
  };

  const markAllAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      if (user) {
        localStorage.setItem(`notifications_${user._id}`, JSON.stringify(updated));
      }
      return updated;
    });
    setUnreadCount(0);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
    if (user) {
      localStorage.removeItem(`notifications_${user._id}`);
    }
  };

  // Add some demo notifications for testing
  const addDemoNotifications = () => {
    const demoNotifications = [
      {
        id: Date.now() + 1,
        type: 'task_assigned',
        title: 'Công việc mới được giao',
        message: 'Bạn đã được giao công việc "Thiết kế logo"',
        read: false,
        timestamp: new Date().toISOString()
      },
      {
        id: Date.now() + 2,
        type: 'payment_received',
        title: 'Thanh toán đã nhận',
        message: 'Bạn đã nhận được $500 cho công việc hoàn thành',
        read: false,
        timestamp: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
      },
      {
        id: Date.now() + 3,
        type: 'task_completed',
        title: 'Công việc hoàn thành',
        message: 'Freelancer đã hoàn thành công việc "Phát triển website"',
        read: true,
        timestamp: new Date(Date.now() - 7200000).toISOString() // 2 hours ago
      }
    ];

    setNotifications(prev => {
      const updated = [...demoNotifications, ...prev].slice(0, 50);
      if (user) {
        localStorage.setItem(`notifications_${user._id}`, JSON.stringify(updated));
      }
      return updated;
    });
    setUnreadCount(prev => prev + 2); // 2 unread demo notifications
  };

  const value = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearNotifications,
    addDemoNotifications
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};