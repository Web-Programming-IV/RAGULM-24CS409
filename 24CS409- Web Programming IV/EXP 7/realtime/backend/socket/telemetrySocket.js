const { Server } = require('socket.io');

let ioInstance = null;

/**
 * Initialize Socket.IO server on top of Node HTTP server for real-time telemetry.
 */
const initTelemetrySocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PATCH'],
      credentials: true
    }
  });

  ioInstance.on('connection', (socket) => {
    const connectedClients = ioInstance.engine.clientsCount;
    console.log(`[Socket.IO] Client connected: ${socket.id} (total: ${connectedClients})`);

    socket.emit('telemetry:connected', {
      socketId: socket.id,
      connectedClients,
      timestamp: new Date().toISOString()
    });

    ioInstance.emit('telemetry:clients', { connectedClients });

    // Join role-based room (e.g. 'role:admin', 'role:doctor', 'role:patient')
    socket.on('join:role', (role) => {
      if (typeof role === 'string' && ['admin', 'doctor', 'patient'].includes(role.toLowerCase())) {
        socket.join(`role:${role.toLowerCase()}`);
      }
    });

    // Join patient-specific room for scoped telemetry streams
    socket.on('join:patient', (patientId) => {
      if (patientId) {
        socket.join(`patient:${patientId}`);
      }
    });

    // Allow client demo button to emit a simulated live telemetry pulse
    socket.on('telemetry:simulate', (payload = {}) => {
      const pulse = {
        patientId: payload.patientId || 'PT-1001',
        patientName: payload.patientName || 'Robert Carter',
        heartRate: payload.heartRate ?? Math.floor(72 + Math.random() * 48),
        spo2: payload.spo2 ?? Math.floor(92 + Math.random() * 8),
        temperature: payload.temperature ?? Number((36.5 + Math.random() * 2.1).toFixed(1)),
        systolicBP: payload.systolicBP ?? Math.floor(115 + Math.random() * 40),
        diastolicBP: payload.diastolicBP ?? Math.floor(72 + Math.random() * 22),
        recordedAt: new Date().toISOString(),
        source: 'WebSocket Live Simulator'
      };
      ioInstance.emit('vitals:update', pulse);
    });

    socket.on('disconnect', () => {
      const remaining = ioInstance.engine.clientsCount;
      console.log(`[Socket.IO] Client disconnected: ${socket.id} (remaining: ${remaining})`);
      ioInstance.emit('telemetry:clients', { connectedClients: remaining });
    });
  });

  return ioInstance;
};

/**
 * Broadcast real-time vital sign update to connected dashboard clients.
 */
const emitVitalsUpdate = (payload) => {
  if (!ioInstance) return;
  ioInstance.emit('vitals:update', payload);
  if (payload.patientMongoId) {
    ioInstance.to(`patient:${payload.patientMongoId}`).emit('vitals:update', payload);
  }
};

/**
 * Broadcast newly generated clinical alerts immediately over WebSockets.
 */
const emitNewAlerts = (alerts = []) => {
  if (!ioInstance || !alerts.length) return;
  alerts.forEach((alert) => {
    ioInstance.emit('alert:new', alert);
  });
};

/**
 * Broadcast alert acknowledgement so all open portals sync in real time.
 */
const emitAlertAcknowledged = (alert) => {
  if (!ioInstance || !alert) return;
  ioInstance.emit('alert:acknowledged', alert);
};

const getIO = () => ioInstance;

module.exports = {
  initTelemetrySocket,
  emitVitalsUpdate,
  emitNewAlerts,
  emitAlertAcknowledged,
  getIO
};
