const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.get('/', (req, res) => {
  res.send('Freelance Manager API');
});

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Route mẫu
app.use('/api/users', require('./routes/users'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/files', require('./routes/files'));
app.use('/api/notifications', require('./routes/notifications'));

// Integrate socket.io for realtime
const http = require('http');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, {
  cors: {
    origin: '*'
  }
});

// Make io available in routes via app.get('io')
app.set('io', io);

io.on('connection', (socket) => {
  console.log('New socket connected:', socket.id);

  // Join user to their personal room for notifications
  socket.on('join', (data) => {
    if (data.userId) {
      socket.join(`user_${data.userId}`);
      console.log(`User ${data.userId} joined their room`);
    }
    if (data.room) {
      socket.join(data.room);
      console.log(`Socket ${socket.id} joined room ${data.room}`);
    }
  });

  // Handle task updates
  socket.on('task:update', (data) => {
    // Broadcast to all clients except sender
    socket.broadcast.emit('task:updated', data);
  });

  // Handle chat messages for tasks
  socket.on('chat:message', (data) => {
    // data: { taskId, from, message, timestamp }
    if (data && data.taskId) {
      io.to(`task_${data.taskId}`).emit('chat:message', data);
    }
  });

  // Join task-specific room for chat
  socket.on('join:task', (taskId) => {
    socket.join(`task_${taskId}`);
    console.log(`Socket ${socket.id} joined task room ${taskId}`);
  });

  // Leave task room
  socket.on('leave:task', (taskId) => {
    socket.leave(`task_${taskId}`);
    console.log(`Socket ${socket.id} left task room ${taskId}`);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
