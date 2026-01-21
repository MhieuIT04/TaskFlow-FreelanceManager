import React, { useState } from 'react';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  FileText, 
  MessageCircle, 
  CreditCard, 
  Unlock, 
  Zap, 
  MoreVertical,
  User,
  Calendar
} from 'lucide-react';

export default function MobileTaskCard({ 
  task, 
  onChat, 
  onPayment, 
  onRelease, 
  onSimulate, 
  user, 
  isDragging = false 
}) {
  const [showActions, setShowActions] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Todo': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'In Progress': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Done': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Paid': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Released': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Card className={`mb-3 transition-all duration-200 ${
      isDragging ? 'rotate-2 shadow-xl scale-105 opacity-80' : 'hover:shadow-md'
    } ${showActions ? 'ring-2 ring-primary ring-opacity-50' : ''}`}>
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h4 className="font-semibold text-foreground text-sm leading-tight flex items-start">
              <FileText className="w-4 h-4 mr-2 mt-0.5 text-muted-foreground flex-shrink-0" />
              <span className="line-clamp-2">{task.title}</span>
            </h4>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowActions(!showActions)}
            className="h-8 w-8 ml-2 flex-shrink-0"
          >
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>

        {/* Description */}
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>

        {/* Status & Payment Info */}
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge className={`text-xs px-2 py-1 ${getStatusColor(task.status)}`}>
            {task.status === 'Todo' ? 'Cần làm' : 
             task.status === 'In Progress' ? 'Đang làm' : 'Hoàn thành'}
          </Badge>
          
          {task.paymentStatus && (
            <Badge className={`text-xs px-2 py-1 ${getPaymentStatusColor(task.paymentStatus)}`}>
              {task.paymentStatus === 'Pending' ? 'Chờ thanh toán' :
               task.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Đã giải ngân'}
            </Badge>
          )}
          
          {task.paymentAmount && (
            <Badge variant="outline" className="text-xs px-2 py-1">
              ${task.paymentAmount}
            </Badge>
          )}
        </div>

        {/* Assignment Info */}
        {(task.createdBy || task.assignedTo) && (
          <div className="flex items-center text-xs text-muted-foreground mb-3 space-x-4">
            {task.createdBy && (
              <div className="flex items-center">
                <User className="w-3 h-3 mr-1" />
                <span>Client: {task.createdBy.name}</span>
              </div>
            )}
            {task.assignedTo && (
              <div className="flex items-center">
                <User className="w-3 h-3 mr-1" />
                <span>FL: {task.assignedTo.name}</span>
              </div>
            )}
          </div>
        )}

        {/* Actions - Collapsible on mobile */}
        <div className={`transition-all duration-200 overflow-hidden ${
          showActions ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0 md:max-h-none md:opacity-100'
        }`}>
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onChat(task)}
              className="text-blue-700 border-blue-200 hover:bg-blue-50 text-xs h-8"
            >
              <MessageCircle className="w-3 h-3 mr-1" />
              Chat
            </Button>

            {user && user.role === 1 && task.paymentStatus === 'Pending' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPayment(task)}
                className="text-green-700 border-green-200 hover:bg-green-50 text-xs h-8"
              >
                <CreditCard className="w-3 h-3 mr-1" />
                Thanh toán
              </Button>
            )}

            {user && user.role === 1 && task.paymentStatus === 'Paid' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onRelease(task)}
                className="text-orange-700 border-orange-200 hover:bg-orange-50 text-xs h-8"
              >
                <Unlock className="w-3 h-3 mr-1" />
                Giải ngân
              </Button>
            )}

            {process.env.NODE_ENV === 'development' && 
             user && user.role === 1 && task.paymentStatus === 'Pending' && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onSimulate(task)}
                className="text-purple-700 border-purple-200 hover:bg-purple-50 text-xs h-8"
              >
                <Zap className="w-3 h-3 mr-1" />
                Demo
              </Button>
            )}
          </div>
        </div>

        {/* Drag Handle Indicator */}
        <div className="flex justify-center mt-3 md:hidden">
          <div className="w-8 h-1 bg-muted-foreground/30 rounded-full"></div>
        </div>
      </CardContent>
    </Card>
  );
}