const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const roverRoutes = require('./routes/rover');
const diseaseRoutes = require('./routes/disease');
const chatbotRoutes = require('./routes/chatbot');
const newsRoutes = require('./routes/news');
const schemesRoutes = require('./routes/schemes');
const communityRoutes = require('./routes/community');
const learningRoutes = require('./routes/learning');
const weatherRoutes = require('./routes/weather');
const notificationRoutes = require('./routes/notifications');

// Import database connection
const connectDB = require('./config/db');

// Initialize app
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/rover', roverRoutes);
app.use('/api/disease', diseaseRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/schemes', schemesRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/notifications', notificationRoutes);
app.use('/api/ai', require('./routes/ai'));

// Serve frontend pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/login.html'));
});
app.get('/register', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/register.html'));
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'running',
    timestamp: new Date().toISOString(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     🌾 FARMING HUB SERVER RUNNING 🌾      ║
╠════════════════════════════════════════════╣
║  Port: ${PORT}                              
║  Environment: ${process.env.NODE_ENV || 'development'}     
║  MongoDB: ${mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Connecting...'}
║                                            ║
║  Access: http://localhost:${PORT}         
╚════════════════════════════════════════════╝
  `);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err.message);
  process.exit(1);
});