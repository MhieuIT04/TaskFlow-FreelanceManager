import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../context/NotificationContext';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Bell, 
  X, 
  CheckCheck, 
  Trash2, 
  Clock, 
  DollarSign, 
  CheckCircle, 
  AlertCircle,
  Plus
} from 'lucide-react';

const NotificationIcon = ({ type }) => {
  switch (type) {
    case 'task_assigned':
      return <AlertCircle className="icon-sm text-blue-500" />;
    case 'payment_received':
      return <DollarSign className="icon-sm text-green-500" />;
    case 'task_completed':
      return <CheckCircle className="icon-sm text-purple-500" />;
    default:
      return <Bell className="icon-sm text-gray-500" />;
  }
};

const formatTime = (timestamp) => {
  const now = new Date();
  const time = new Date(timestamp);
  const diff = now - time;
  
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  if (hours < 24) return `${hours} giờ trước`;
  return `${days} ngày trước`;
};

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead, 
    clearNotifications,
    addDemoNotifications 
  } = useNotifications();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Notification Bell Button */}
      <Button 
        variant="ghost" 
        size="icon" 
        className="relative"
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell className="icon-sm" />
        {unreadCount > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 w-5 h-5 text-xs flex items-center justify-center p-0 min-w-0"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </Badge>
        )}
      </Button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 z-50 animate-slide-up">
          <Card className="shadow-lg border-border">
            {/* Header */}
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Thông báo</CardTitle>
                <div className="flex items-center space-x-2">
                  {/* Demo button for testing */}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={addDemoNotifications}
                    className="h-8 w-8"
                    title="Thêm thông báo demo"
                  >
                    <Plus className="icon-xs" />
                  </Button>
                  
                  {notifications.length > 0 && (
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={markAllAsRead}
                        className="h-8 w-8"
                        title="Đánh dấu tất cả đã đọc"
                      >
                        <CheckCheck className="icon-xs" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={clearNotifications}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        title="Xóa tất cả"
                      >
                        <Trash2 className="icon-xs" />
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsOpen(false)}
                    className="h-8 w-8"
                  >
                    <X className="icon-xs" />
                  </Button>
                </div>
              </div>
              {unreadCount > 0 && (
                <p className="text-sm text-muted-foreground">
                  Bạn có {unreadCount} thông báo chưa đọc
                </p>
              )}
            </CardHeader>

            {/* Content */}
            <CardContent className="p-0">
              {notifications.length === 0 ? (
                <div className="p-6 text-center">
                  <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                  <p className="text-muted-foreground">Chưa có thông báo nào</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={addDemoNotifications}
                    className="mt-3"
                  >
                    Thêm thông báo demo
                  </Button>
                </div>
              ) : (
                <div className="max-h-96 overflow-y-auto">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border-b border-border cursor-pointer hover:bg-muted/50 transition-colors ${
                        !notification.read ? 'bg-primary/5 border-l-4 border-l-primary' : ''
                      }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 mt-1">
                          <NotificationIcon type={notification.type} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className={`text-sm font-medium ${
                              !notification.read ? 'text-foreground' : 'text-muted-foreground'
                            }`}>
                              {notification.title}
                            </h4>
                            {!notification.read && (
                              <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0"></div>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <div className="flex items-center mt-2 text-xs text-muted-foreground">
                            <Clock className="icon-xs mr-1" />
                            {formatTime(notification.timestamp)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}