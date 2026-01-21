import React, { useEffect, useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import io from 'socket.io-client';
import PaymentModal from '../components/PaymentModal';
import CreateTaskModal from '../components/CreateTaskModal';
import ImagePreview from '../components/ImagePreview';
import FileUpload from '../components/FileUpload';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { MessageCircle, CreditCard, Unlock, Zap, FileText, Plus, Paperclip } from 'lucide-react';

let socket;

const columnOrder = ['Todo', 'In Progress', 'Done'];

const columnConfig = {
  'Todo': {
    title: 'Cần làm',
    bgColor: 'bg-gray-50',
    borderColor: 'border-gray-200',
    headerColor: 'bg-gray-100'
  },
  'In Progress': {
    title: 'Đang làm',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    headerColor: 'bg-blue-100'
  },
  'Done': {
    title: 'Hoàn thành',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    headerColor: 'bg-green-100'
  }
};

function TasksBoard() {
  const { authAxios, user } = useContext(AuthContext);
  const [columns, setColumns] = useState({ Todo: [], 'In Progress': [], Done: [] });
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatText, setChatText] = useState('');
  const [selectedForPayment, setSelectedForPayment] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFileUpload, setShowFileUpload] = useState(null); // taskId for file upload

  // Helper to update single task in columns
  const upsertTask = (task) => {
    setColumns(prev => {
      const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
      // Remove existing
      Object.keys(copy).forEach(k => { copy[k] = copy[k].filter(t => t._id !== task._id); });
      if (!task.status) task.status = 'Todo';
      copy[task.status] = [...copy[task.status], task];
      return copy;
    });
  };

  useEffect(() => {
    if (!user) return; // require login

    const fetchTasks = async () => {
      try {
        const res = await authAxios.get('/api/tasks?user=me');
        const grouped = { Todo: [], 'In Progress': [], Done: [] };
        res.data.forEach(t => grouped[t.status || 'Todo'].push(t));
        setColumns(grouped);
      } catch (err) {
        console.error('fetchTasks error:', err.response ? err.response.data : err.message);
      }
    };
    fetchTasks();

    socket = io();
    socket.on('connect', () => console.log('socket connected'));
    socket.on('task:created', (task) => {
      upsertTask(task);
    });
    socket.on('task:updated', (task) => {
      upsertTask(task);
    });

    socket.on('chat:message', (data) => {
      // Append message
      setMessages(prev => [...prev, data]);
    });

    socket.on('payment:succeeded', ({ taskId, paymentAmount }) => {
      // Update the task payment status locally
      setColumns(prev => {
        const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
        Object.keys(copy).forEach(k => {
          copy[k] = copy[k].map(t => t._id === taskId ? { ...t, paymentStatus: 'Paid', paymentAmount } : t);
        });
        return copy;
      });
    });

    socket.on('payment:released', ({ taskId, amount }) => {
      setColumns(prev => {
        const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
        Object.keys(copy).forEach(k => {
          copy[k] = copy[k].map(t => t._id === taskId ? { ...t, paymentStatus: 'Released' } : t);
        });
        return copy;
      });
    });

    socket.on('attachment:uploaded', (data) => {
      // Update task with new attachments
      setColumns(prev => {
        const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
        Object.keys(copy).forEach(k => {
          copy[k] = copy[k].map(t => 
            t._id === data.taskId 
              ? { ...t, attachments: [...(t.attachments || []), ...data.attachments] }
              : t
          );
        });
        return copy;
      });
    });

    socket.on('attachment:deleted', (data) => {
      // Remove attachment from task
      setColumns(prev => {
        const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
        Object.keys(copy).forEach(k => {
          copy[k] = copy[k].map(t => 
            t._id === data.taskId 
              ? { ...t, attachments: (t.attachments || []).filter(att => att.filename !== data.filename) }
              : t
          );
        });
        return copy;
      });
    });

    return () => {
      if (socket) socket.disconnect();
    };
  }, [authAxios]);

  useEffect(() => {
    // Join chat room when activeChat changes
    if (!socket) return;
    if (activeChat) {
      setMessages([]);
      socket.emit('join', activeChat._id);
    }
  }, [activeChat]);

  const sendChat = () => {
    if (!chatText || !activeChat) return;
    const data = { room: activeChat._id, from: user ? user.name : 'Anonymous', text: chatText };
    socket.emit('chat:message', data);
    setMessages(prev => [...prev, data]);
    setChatText('');
  };

  const handleFileUpload = async (taskId, formData) => {
    try {
      const response = await authAxios.post(`/api/files/attachment/${taskId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Update task locally with new attachments
      setColumns(prev => {
        const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
        Object.keys(copy).forEach(k => {
          copy[k] = copy[k].map(t => 
            t._id === taskId 
              ? { ...t, attachments: [...(t.attachments || []), ...response.data.attachments] }
              : t
          );
        });
        return copy;
      });
      
      setShowFileUpload(null);
      alert(`Đã upload ${response.data.attachments.length} file thành công!`);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload thất bại: ' + (error.response?.data?.message || error.message));
    }
  };

  const onDragEnd = async (result) => {
    const { source, destination, draggableId } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceCol = source.droppableId;
    const destCol = destination.droppableId;
    const task = columns[sourceCol].find(t => t._id === draggableId);
    if (!task) return;

    // Optimistic UI update
    setColumns(prev => {
      const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
      copy[sourceCol] = copy[sourceCol].filter(t => t._id !== draggableId);
      copy[destCol] = [...copy[destCol]];
      copy[destCol].splice(destination.index, 0, { ...task, status: destCol });
      return copy;
    });

    try {
      await authAxios.patch(`/api/tasks/${draggableId}/status`, { status: destCol });
    } catch (err) {
      console.error(err);
      // Optionally refetch
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="card max-w-md text-center animate-fade-in">
          <h2 className="text-xl font-semibold text-slate-900 mb-2">Yêu cầu đăng nhập</h2>
          <p className="text-slate-600 mb-6">Bạn cần đăng nhập để xem bảng công việc</p>
          <a href="/login" className="btn-primary">Đăng nhập ngay</a>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Bảng công việc</h1>
              <p className="text-muted-foreground">
                Quản lý và theo dõi tiến độ các task của bạn
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {user.role === 1 && (
                <Button
                  onClick={() => setShowCreateModal(true)}
                  className="shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Plus className="icon-sm mr-2" />
                  Tạo task mới
                </Button>
              )}
              <div className="text-sm text-muted-foreground">
                Xin chào, <span className="font-semibold text-foreground">{user.name}</span>
              </div>
              <Badge variant={user.role === 1 ? 'default' : 'secondary'}>
                {user.role === 1 ? 'Client' : 'Freelancer'}
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {columnOrder.map(col => {
              const config = columnConfig[col];
              return (
                <Droppable droppableId={col} key={col}>
                  {(provided, snapshot) => (
                    <Card 
                      ref={provided.innerRef} 
                      {...provided.droppableProps} 
                      className={`min-h-[600px] transition-all duration-200 ${
                        snapshot.isDraggingOver ? 'ring-2 ring-primary ring-opacity-50 shadow-lg' : ''
                      }`}
                    >
                      {/* Column Header */}
                      <CardHeader className={`rounded-t-lg ${
                        col === 'Todo' ? 'bg-slate-50' : 
                        col === 'In Progress' ? 'bg-blue-50' : 'bg-green-50'
                      }`}>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{config.title}</CardTitle>
                          <Badge variant="outline" className="bg-background">
                            {columns[col].length}
                          </Badge>
                        </div>
                      </CardHeader>

                      {/* Tasks */}
                      <CardContent className="space-y-4">
                        {columns[col].map((task, index) => (
                          <Draggable draggableId={task._id} index={index} key={task._id}>
                            {(provided, snapshot) => (
                              <Card 
                                ref={provided.innerRef} 
                                {...provided.draggableProps} 
                                {...provided.dragHandleProps}
                                className={`cursor-move transition-all duration-200 ${snapshot.isDragging ? 'rotate-2 shadow-xl scale-105' : 'hover:shadow-lg hover:-translate-y-1'}`}
                              >
                                <CardContent className="p-4">
                                  <div className="mb-4">
                                    <h4 className="font-semibold text-foreground mb-2 flex items-center">
                                      <FileText className="icon-sm mr-2 text-muted-foreground" />
                                      {task.title}
                                    </h4>
                                    <p className="text-sm text-muted-foreground line-clamp-2">{task.description}</p>
                                  </div>

                                  {/* Attachments Preview */}
                                  {task.attachments && task.attachments.length > 0 && (
                                    <div className="mb-4">
                                      <ImagePreview 
                                        attachments={task.attachments} 
                                        maxPreview={2}
                                        showDetails={false}
                                      />
                                    </div>
                                  )}

                                  {/* Payment Status */}
                                  {task.paymentStatus && (
                                    <div className="mb-4">
                                      <Badge 
                                        variant={
                                          task.paymentStatus === 'Pending' ? 'warning' :
                                          task.paymentStatus === 'Paid' ? 'info' : 'success'
                                        }
                                      >
                                        {task.paymentStatus === 'Pending' ? 'Chờ thanh toán' :
                                         task.paymentStatus === 'Paid' ? 'Đã thanh toán' : 'Đã giải ngân'}
                                      </Badge>
                                      {task.paymentAmount && (
                                        <span className="ml-2 text-xs text-muted-foreground font-medium">
                                          ${task.paymentAmount}
                                        </span>
                                      )}
                                    </div>
                                  )}

                                  {/* Action Buttons */}
                                  <div className="flex flex-wrap gap-2">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => setActiveChat(task)}
                                      className="text-blue-700 border-blue-200 hover:bg-blue-50"
                                    >
                                      <MessageCircle className="icon-xs mr-1" />
                                      Chat
                                    </Button>

                                    {/* File Upload Button - for task participants */}
                                    {(user.role === 1 && task.createdBy?._id === user._id) || 
                                     (user.role === 2 && task.assignedTo?._id === user._id) ? (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setShowFileUpload(task._id)}
                                        className="text-indigo-700 border-indigo-200 hover:bg-indigo-50"
                                      >
                                        <Paperclip className="icon-xs mr-1" />
                                        File
                                      </Button>
                                    ) : null}

                                    {user && user.role === 1 && task.paymentStatus === 'Pending' && (
                                      <>
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() => setSelectedForPayment(task)}
                                          className="text-green-700 border-green-200 hover:bg-green-50"
                                        >
                                          <CreditCard className="icon-xs mr-1" />
                                          Thanh toán
                                        </Button>
                                        
                                        {process.env.NODE_ENV === 'development' && (
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={async () => {
                                              try {
                                                await authAxios.post('/api/payments/simulate-paid', { taskId: task._id, amount: task.paymentAmount || 100 });
                                                alert('Mô phỏng thanh toán thành công');
                                              } catch (err) {
                                                console.error(err);
                                                alert('Mô phỏng thất bại');
                                              }
                                            }}
                                            className="text-purple-700 border-purple-200 hover:bg-purple-50"
                                          >
                                            <Zap className="icon-xs mr-1" />
                                            Mô phỏng
                                          </Button>
                                        )}
                                      </>
                                    )}

                                    {user && user.role === 1 && task.paymentStatus === 'Paid' && (
                                      <div className="relative group">
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={async () => {
                                            if (window.confirm('Bạn có chắc muốn giải ngân? Tiền sẽ được chuyển vào tài khoản freelancer và không thể hoàn tác.')) {
                                              try {
                                                await authAxios.post('/api/payments/release', { taskId: task._id });
                                                alert('Giải ngân thành công! Freelancer đã nhận được tiền.');
                                              } catch (err) {
                                                console.error(err);
                                                alert('Giải ngân thất bại: ' + (err.response?.data?.message || err.message));
                                              }
                                            }
                                          }}
                                          className="text-orange-700 border-orange-200 hover:bg-orange-50"
                                        >
                                          <Unlock className="icon-xs mr-1" />
                                          Giải ngân
                                        </Button>
                                        
                                        {/* Tooltip */}
                                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                                          Chuyển tiền từ escrow cho freelancer khi công việc hoàn thành
                                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </CardContent>
                              </Card>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                        
                        {/* Empty State */}
                        {columns[col].length === 0 && (
                          <div className="text-center py-12">
                            <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                            <p className="text-sm text-muted-foreground">Chưa có task nào</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </Droppable>
              );
            })}
          </div>
        </DragDropContext>
      </div>
      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal
          authAxios={authAxios}
          onClose={() => setShowCreateModal(false)}
          onTaskCreated={(task) => {
            upsertTask(task);
            setShowCreateModal(false);
          }}
        />
      )}

      {/* Payment modal */}
      {selectedForPayment && (
        <PaymentModal 
          task={selectedForPayment} 
          authAxios={authAxios} 
          onClose={() => setSelectedForPayment(null)} 
          onPaid={(amount) => {
            // update UI to Paid
            setColumns(prev => {
              const copy = { Todo: [...prev.Todo], 'In Progress': [...prev['In Progress']], Done: [...prev.Done] };
              Object.keys(copy).forEach(k => {
                copy[k] = copy[k].map(t => t._id === selectedForPayment._id ? { ...t, paymentStatus: 'Paid', paymentAmount: amount } : t);
              });
              return copy;
            });
            setSelectedForPayment(null);
          }} 
        />
      )}

      {/* File Upload Modal */}
      {showFileUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4 max-h-[80vh] overflow-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upload file đính kèm</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowFileUpload(null)}
                >
                  <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <FileUpload
                onUpload={(formData) => handleFileUpload(showFileUpload, formData)}
                maxFiles={10}
                maxSize={50 * 1024 * 1024} // 50MB
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv,.rtf,.zip,.rar,.7z,.tar,.gz"
                multiple={true}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chat panel */}
      {activeChat && (
        <Card className="fixed right-6 bottom-6 w-96 max-h-[500px] overflow-hidden z-50 animate-slide-up">
          {/* Chat Header */}
          <CardHeader className="bg-muted/50 border-b">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <CardTitle className="text-sm truncate flex items-center">
                  <MessageCircle className="icon-sm mr-2" />
                  Chat: {activeChat.title}
                </CardTitle>
                <p className="text-xs text-muted-foreground truncate mt-1">
                  Cuộc trò chuyện giữa {activeChat.createdBy?.name} (Client) và {activeChat.assignedTo?.name || 'Chưa giao'} (Freelancer)
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setActiveChat(null)}
                className="ml-4 h-8 w-8"
              >
                <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
            </div>
          </CardHeader>
          
          {/* Messages */}
          <CardContent className="p-4 h-64 overflow-y-auto bg-muted/20">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-8">
                <MessageCircle className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
                <p>Chưa có tin nhắn nào</p>
              </div>
            ) : (
              messages.map((m, i) => (
                <div key={i} className="mb-4">
                  <div className={`inline-block max-w-xs px-4 py-2 rounded-xl text-sm shadow-sm ${
                    m.from === user?.name 
                      ? 'bg-primary text-primary-foreground ml-auto' 
                      : 'bg-card text-card-foreground border'
                  }`}>
                    <div className="font-medium text-xs mb-1 opacity-75">{m.from}</div>
                    <div>{m.text}</div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
          
          {/* Chat Input */}
          <div className="p-4 border-t bg-card">
            <div className="flex space-x-3">
              <input 
                value={chatText} 
                onChange={e => setChatText(e.target.value)} 
                placeholder="Nhập tin nhắn..." 
                className="flex-1 px-4 py-2 border border-input rounded-xl focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent text-sm transition-all duration-200 bg-background"
                onKeyDown={e => e.key === 'Enter' && sendChat()}
              />
              <Button
                onClick={sendChat}
                disabled={!chatText.trim()}
                size="icon"
                className="h-10 w-10"
              >
                <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export default TasksBoard;