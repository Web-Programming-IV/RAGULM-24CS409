import { useCallback, useEffect, useState } from 'react';
import { socket } from '../services/socket';

export function useRealtimeTelemetry({ role, patientId, onRefreshNeeded } = {}) {
  const [connected, setConnected] = useState(socket.connected);
  const [connectedClients, setConnectedClients] = useState(1);
  const [liveEvents, setLiveEvents] = useState([]);
  const [latestPulse, setLatestPulse] = useState(null);

  useEffect(() => {
    if (!socket.connected) {
      socket.connect();
    }

    const handleConnect = () => {
      setConnected(true);
      if (role) socket.emit('join:role', role);
      if (patientId) socket.emit('join:patient', patientId);
    };

    const handleDisconnect = () => setConnected(false);

    const handleClients = (data) => {
      if (typeof data?.connectedClients === 'number') {
        setConnectedClients(data.connectedClients);
      }
    };

    const handleVitalsUpdate = (pulse) => {
      setLatestPulse(pulse);
      setLiveEvents((prev) => [
        {
          id: `vital-${Date.now()}-${Math.random()}`,
          kind: 'vitals',
          title: `${pulse.patientName} (${pulse.patientId})`,
          detail: `${pulse.heartRate} BPM • ${pulse.spo2}% SpO₂ • ${pulse.temperature} °C • ${pulse.systolicBP}/${pulse.diastolicBP} mmHg`,
          timestamp: pulse.recordedAt || new Date().toISOString()
        },
        ...prev.slice(0, 14)
      ]);
      if (onRefreshNeeded) onRefreshNeeded();
    };

    const handleNewAlert = (alert) => {
      setLiveEvents((prev) => [
        {
          id: `alert-${alert._id || Date.now()}`,
          kind: 'alert',
          severity: alert.severity,
          title: `${alert.type} (${alert.severity})`,
          detail: `${alert.patientName}: ${alert.metricValue} — ${alert.message}`,
          timestamp: alert.createdAt || new Date().toISOString()
        },
        ...prev.slice(0, 14)
      ]);
      if (onRefreshNeeded) onRefreshNeeded();
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    socket.on('telemetry:clients', handleClients);
    socket.on('vitals:update', handleVitalsUpdate);
    socket.on('alert:new', handleNewAlert);

    if (socket.connected) {
      handleConnect();
    }

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('telemetry:clients', handleClients);
      socket.off('vitals:update', handleVitalsUpdate);
      socket.off('alert:new', handleNewAlert);
    };
  }, [role, patientId, onRefreshNeeded]);

  const emitSimulatedPulse = useCallback((payload = {}) => {
    socket.emit('telemetry:simulate', payload);
  }, []);

  return {
    connected,
    connectedClients,
    liveEvents,
    latestPulse,
    emitSimulatedPulse
  };
}
