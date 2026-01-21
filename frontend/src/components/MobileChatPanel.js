import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { MessageCircle, X, Send, Minimize2, Maximize2 } from 'lucide-react';

export default function MobileChatPanel({ 
  activeChat, 
  messages, 
  chatText, 
  setChatText, 
  sendChat, 
  onClose, 
  user 
}) {
  const [isMinimized, setIsMinimized] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  if (!activeChat) return null;

  // Mobile fullscreen mode
  if (isFullscreen) {
    return (
      <div className="fixed inset-0 bg-background z-50 flex flex-col md:hidden">
        {/* Header */}
        <div className="bg-card border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground truncate flex items-center">
                <MessageCircle className="w-5 h-5 mr-2" />
                {activeChat.title}
              </h3>
              <p className="text-sm text-muted-foreground truncate">
                {activeChat.createdBy?.name} ↔ {activeChat.assignedTo?.name || 'Chưa giao'}
              </p>
            </div>
            <div className="flex items-center space-x-2 ml-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsFullscreen(false)}
                className="h-8 w-8"
              >
                <Minimize2 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-muted/20">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <MessageCircle className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <p>Chưa có tin nhắn nào</p>
              <p className="text-sm mt-2">Bắt đầu cuộc trò chuyện!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === user?.name ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs px-4 py-3 rounded-2xl shadow-sm ${
                    m.from === user?.name 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-card text-card-foreground border'
                  }`}>
                    <div className="font-medium text-xs mb-1 opacity-75">{m.from}</div>
                    <div className="text-sm leading-relaxed">{m.text}</div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t bg-card">
          <div className="flex space-x-3">
            <input 
              value={chatText} 
              onChange={e => setChatText(e.target.value)} 
              placeholder="Nhập tin nhắn..." 
              className="flex-1 px-4 py-3 border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-sm transition-all duration-200 bg-background"
              onKeyPress={e => e.key === 'Enter' && sendChat()}
            />
            <Button
              onClick={sendChat}
              disabled={!chatText.trim()}
              size="icon"
              className="h-12 w-12"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Regular chat panel (desktop + mobile minimized)
  return (
    <Card className={`fixed right-4 bottom-4 w-80 max-w-[calc(100vw-2rem)] z-50 animate-slide-up transition-all duration-200 ${
      isMinimized ? 'h-14' : 'h-96 max-h-[70vh]'
    } md:w-96 md:max-w-none`}>
      {/* Header */}
      <CardHeader className="bg-muted/50 border-b p-3">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-sm truncate flex items-center">
              <MessageCircle className="w-4 h-4 mr-2" />
              {activeChat.title}
            </CardTitle>
            {!isMinimized && (
              <p className="text-xs text-muted-foreground truncate mt-1">
                {activeChat.createdBy?.name} ↔ {activeChat.assignedTo?.name || 'Chưa giao'}
              </p>
            )}
          </div>
          <div className="flex items-center space-x-1 ml-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMinimized(!isMinimized)}
              className="h-6 w-6 md:hidden"
            >
              {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFullscreen(true)}
              className="h-6 w-6 md:hidden"
            >
              <Maximize2 className="w-3 h-3" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-6 w-6"
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {!isMinimized && (
        <>
          {/* Messages */}
          <CardContent className="p-3 h-48 overflow-y-auto bg-muted/20">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-8">
                <MessageCircle className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
                <p>Chưa có tin nhắn nào</p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.from === user?.name ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs px-3 py-2 rounded-xl text-sm shadow-sm ${
                      m.from === user?.name 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-card text-card-foreground border'
                    }`}>
                      <div className="font-medium text-xs mb-1 opacity-75">{m.from}</div>
                      <div>{m.text}</div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </CardContent>
          
          {/* Input */}
          <div className="p-3 border-t bg-card">
            <div className="flex space-x-2">
              <input 
                value={chatText} 
                onChange={e => setChatText(e.target.value)} 
                placeholder="Nhập tin nhắn..." 
                className="flex-1 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-sm transition-all duration-200 bg-background"
                onKeyPress={e => e.key === 'Enter' && sendChat()}
              />
              <Button
                onClick={sendChat}
                disabled={!chatText.trim()}
                size="icon"
                className="h-8 w-8"
              >
                <Send className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}