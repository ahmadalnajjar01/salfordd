const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const profileRoutes = require('./routes/profileRoutes');
const bookmarkRoutes = require('./routes/bookmarks');
const notificationRoutes = require('./routes/notifications');

const app = express();
const server = http.createServer(app);

// Configure CORS for Express
const corsOptions = {
  origin: ['http://localhost:8081', 'http://192.168.1.104:8081', 'http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// Debug logging for requests
app.use((req, res, next) => {
  console.log(`Request: ${req.method} ${req.url} from ${req.headers.origin}`);
  next();
});

// Configure Socket.IO with CORS
const io = new Server(server, {
  cors: corsOptions,
});

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

// Make io accessible in routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/user', profileRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/notifications', notificationRoutes);

// Socket.IO connection
io.on('connection', (socket) => {
  console.log('A client connected:', socket.id);

  socket.on('join', (userId) => {
    console.log(`User ${userId} joined room`);
    socket.join(userId);
  });

  socket.on('disconnect', () => {
    console.log('A client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});