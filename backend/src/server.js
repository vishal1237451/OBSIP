require('dotenv').config();
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const { seedInitialData } = require('./utils/seed');
const { initSocket } = require('./sockets/orderSocket');
const { initStockCheckCron } = require('./jobs/stockCheckCron');
const { errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const pizzaRoutes = require('./routes/pizzaRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const orderRoutes = require('./routes/orderRoutes');

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Socket setup
initSocket(io);

// Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/pizzas', pizzaRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/orders', orderRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Pizza Delivery API running cleanly.' });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Start Server & Initialize Services
const startServer = async () => {
  try {
    await connectDB();
    await seedInitialData();
    initStockCheckCron();

    server.listen(PORT, () => {
      console.log(`\n=================================================`);
      console.log(`🍕 Pizza Delivery Backend Running on Port ${PORT}`);
      console.log(`📡 Socket.IO Realtime Server Ready`);
      console.log(`=================================================\n`);
    });
  } catch (err) {
    console.error(`[Server Start Error] ${err.message}`);
  }
};

startServer();
