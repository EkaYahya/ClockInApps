const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const teamRoutes = require('./routes/teams');
const shiftRoutes = require('./routes/shifts');
const timeEntryRoutes = require('./routes/timeEntries');
const taskRoutes = require('./routes/tasks');
const chatRoutes = require('./routes/chats');
const notificationRoutes = require('./routes/notifications');
const knowledgeRoutes = require('./routes/knowledge');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');
const { authenticateToken } = require('./middleware/auth');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/teams', authenticateToken, teamRoutes);
app.use('/api/shifts', authenticateToken, shiftRoutes);
app.use('/api/time-entries', authenticateToken, timeEntryRoutes);
app.use('/api/tasks', authenticateToken, taskRoutes);
app.use('/api/chats', authenticateToken, chatRoutes);
app.use('/api/notifications', authenticateToken, notificationRoutes);
app.use('/api/knowledge', authenticateToken, knowledgeRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'ConnectTeam API is running' });
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);
  
  // Join user to their personal room for notifications
  socket.on('join-user-room', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined their room`);
  });
  
  // Handle chat events
  socket.on('join-chat', (chatId) => {
    socket.join(`chat-${chatId}`);
    console.log(`User ${socket.id} joined chat ${chatId}`);
  });
  
  socket.on('leave-chat', (chatId) => {
    socket.leave(`chat-${chatId}`);
    console.log(`User ${socket.id} left chat ${chatId}`);
  });
  
  socket.on('send-message', (data) => {
    // Broadcast message to all users in the chat
    io.to(`chat-${data.chatId}`).emit('new-message', data);
    console.log(`Message sent in chat ${data.chatId}`);
  });
  
  // Handle notification events
  socket.on('send-notification', (data) => {
    // Send notification to specific user
    io.to(`user-${data.userId}`).emit('new-notification', data);
    console.log(`Notification sent to user ${data.userId}`);
  });
  
  // Handle disconnection
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Make io accessible to routes
app.set('io', io);

// Error handling middleware
app.use(errorHandler);

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`ConnectTeam API available at http://localhost:${PORT}`);
});

module.exports = app;