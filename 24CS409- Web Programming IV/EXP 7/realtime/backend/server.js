const http = require('http');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { initTelemetrySocket } = require('./socket/telemetrySocket');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const patientRoutes = require('./routes/patientRoutes');
const doctorRoutes = require('./routes/doctorRoutes');
const monitoringRoutes = require('./routes/monitoringRoutes');
const doctorPortalRoutes = require('./routes/doctorPortalRoutes');
const patientPortalRoutes = require('./routes/patientPortalRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Attach Socket.IO WebSocket server for real-time vitals & alerts
initTelemetrySocket(server);

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json());

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    status: 'OK',
    service: 'CarePulse API',
    database: dbConnected ? 'Connected' : 'Disconnected',
    websocket: 'Socket.IO Ready',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/doctor', doctorPortalRoutes);
app.use('/api/patient', patientPortalRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      server.listen(PORT, () => {
        console.log(`CarePulse EXP 7 backend + WebSockets running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;
module.exports.server = server;
