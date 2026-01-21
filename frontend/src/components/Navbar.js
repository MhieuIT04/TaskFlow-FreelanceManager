import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import NotificationDropdown from './NotificationDropdown';
import { Zap, LogOut, User, Calendar, DollarSign } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-white shadow-sm border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center space-x-8">
            <Link 
              to="/" 
              className="flex items-center space-x-3 group"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <Zap className="icon-md text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                TaskFlow
              </span>
            </Link>
            
            {/* Navigation Links */}
            <div className="hidden md:flex space-x-8">
              <Link to="/" className="nav-link">
                Trang chủ
              </Link>
              <Link to="/tasks" className="nav-link">
                Bảng công việc
              </Link>
              {user && user.role === 1 && (
                <Link to="/freelancers" className="nav-link">
                  Tìm Freelancer
                </Link>
              )}
              <Link to="/reports" className="nav-link">
                Báo cáo
              </Link>
              <Link to="/support" className="nav-link">
                Hỗ trợ
              </Link>
            </div>
          </div>

          {/* Right Side */}
          <div className="flex items-center space-x-4">
            {!user ? (
              <div className="flex items-center space-x-3">
                <Button variant="ghost" asChild>
                  <Link to="/login">
                    Đăng nhập
                  </Link>
                </Button>
                <Button asChild className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700">
                  <Link to="/register">
                    Bắt đầu miễn phí
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                {/* Quick Stats */}
                <div className="hidden lg:flex items-center space-x-4 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <Calendar className="icon-xs mr-1" />
                    <span>5 task</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <DollarSign className="icon-xs mr-1" />
                    <span>$1,250</span>
                  </div>
                </div>

                {/* Notifications */}
                <NotificationDropdown />

                {/* User Menu */}
                <div className="flex items-center space-x-3">
                  <Link to="/profile">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center ring-2 ring-background shadow-sm cursor-pointer hover:scale-105 transition-transform">
                        {user.avatar ? (
                          <img 
                            src={user.avatar} 
                            alt={user.name}
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <span className="text-white text-sm font-semibold">
                            {user.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-background"></div>
                    </div>
                  </Link>
                  
                  <div className="hidden sm:block">
                    <Link to="/profile" className="hover:text-primary transition-colors">
                      <p className="text-sm font-semibold text-foreground">{user.name}</p>
                      <Badge variant={user.role === 1 ? 'default' : 'secondary'} className="text-xs">
                        {user.role === 1 ? 'Client' : 'Freelancer'}
                      </Badge>
                    </Link>
                  </div>
                </div>

                {/* Logout Button */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="text-muted-foreground hover:text-destructive h-8 w-8"
                  title="Đăng xuất"
                >
                  <LogOut className="icon-sm" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
} 