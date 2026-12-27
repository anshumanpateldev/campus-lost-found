
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');
const uploadRoutes = require('./routes/uploadRoutes');
const itemRoutes = require('./routes/itemRoutes');
const authRoutes = require('./routes/authRoutes');
const claimRoutes = require('./routes/claimRoutes');

const app = express();

// 1. CORS CONFIGURATION
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins
}));

// 2. BODY PARSER MIDDLEWARE
app.use(express.json());

// 3. API ROUTES
app.use('/api/upload', uploadRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/claims', claimRoutes);

// 4. HOME ROUTE
app.get('/', (req, res) => {
  res.send('Campus Lost & Found API is running!');
});

// 5. HEALTH CHECK ROUTE
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend server is working!'
  });
});

// 6. START SERVER
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
