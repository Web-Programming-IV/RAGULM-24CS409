const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

dotenv.config();

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json());

// Basic Health Check API demonstrating React <-> Express <-> MongoDB communication
app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'OK',
    service: 'CarePulse API',
    database: dbConnected ? 'Connected' : 'Disconnected',
    architecture: {
      frontend: 'React.js (http://localhost:5173)',
      backend: 'Node.js + Express.js (http://localhost:5000)',
      database: 'MongoDB + Mongoose'
    },
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CarePulse EXP 1 backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
