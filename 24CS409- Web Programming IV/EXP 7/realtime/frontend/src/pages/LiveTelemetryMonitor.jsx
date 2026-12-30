import { useMemo } from 'react';
import { Activity, Bell, Droplets, HeartPulse, Thermometer } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import LiveTelemetryBanner from '../components/LiveTelemetryBanner';
import { useRealtimeTelemetry } from '../hooks/useRealtimeTelemetry';

export default function LiveTelemetryMonitor({ role = 'admin' }) {
  const { connected, connectedClients, liveEvents, latestPulse, emitSimulatedPulse } =
    useRealtimeTelemetry({ role });

  const streamChartData = useMemo(() => {
    return liveEvents
      .filter((e) => e.kind === 'vitals')
      .slice(0, 10)
      .reverse()
      .map((e) => {
        const parts = e.detail.match(/(\d+)\s*BPM\s*•\s*(\d+)%/);
        return {
          time: new Date(e.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          heartRate: parts ? Number(parts[1]) : 76,
          spo2: parts ? Number(parts[2]) : 98
        };
      });
  }, [liveEvents]);

  return (
    <div className="cp-dashboard-stack" style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <LiveTelemetryBanner
        connected={connected}
        connectedClients={connectedClients}
        latestPulse={latestPulse}
        onSimulatePulse={() => emitSimulatedPulse({ patientId: 'PT-1001', patientName: 'Robert Carter' })}
      />

      <div className="cp-vitals-grid">
        <div className="cp-vital-card">
          <div className="cp-vital-top">
            <span className="cp-vital-label">Live Heart Rate</span>
            <HeartPulse size={20} className="cp-text-blue" />
          </div>
          <div className="cp-vital-value">
            <strong>{latestPulse?.heartRate ?? '--'}</strong>
            <span>BPM</span>
          </div>
        </div>
        <div className="cp-vital-card">
          <div className="cp-vital-top">
            <span className="cp-vital-label">Live SpO₂</span>
            <Droplets size={20} className="cp-text-teal" />
          </div>
          <div className="cp-vital-value">
            <strong>{latestPulse?.spo2 ?? '--'}</strong>
            <span>%</span>
          </div>
        </div>
        <div className="cp-vital-card">
          <div className="cp-vital-top">
            <span className="cp-vital-label">Live Temperature</span>
            <Thermometer size={20} className="cp-text-amber" />
          </div>
          <div className="cp-vital-value">
            <strong>{latestPulse?.temperature ?? '--'}</strong>
            <span>°C</span>
          </div>
        </div>
        <div className="cp-vital-card">
          <div className="cp-vital-top">
            <span className="cp-vital-label">Live Blood Pressure</span>
            <Activity size={20} className="cp-text-indigo" />
          </div>
          <div className="cp-vital-value">
            <strong>
              {latestPulse ? `${latestPulse.systolicBP}/${latestPulse.diastolicBP}` : '--/--'}
            </strong>
            <span>mmHg</span>
          </div>
        </div>
      </div>

      <div className="cp-card">
        <div className="cp-card-header">
          <h3>Real-Time WebSocket Vital Stream</h3>
          <span className="cp-chip">{streamChartData.length} Live Packets</span>
        </div>
        <div style={{ width: '100%', height: 240 }}>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={streamChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip />
              <Line type="monotone" dataKey="heartRate" name="Heart Rate" stroke="#0A66C2" strokeWidth={2.5} />
              <Line type="monotone" dataKey="spo2" name="SpO₂ (%)" stroke="#0D9488" strokeWidth={2.5} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="cp-card">
        <div className="cp-card-header">
          <h3>
            <Bell size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Live WebSocket Event Log ({liveEvents.length})
          </h3>
        </div>
        <div className="cp-alerts-list">
          {liveEvents.length === 0 ? (
            <p className="cp-muted-text">Click &ldquo;Emit Live Pulse&rdquo; or submit a vital reading to stream events in real time.</p>
          ) : (
            liveEvents.map((ev) => (
              <div
                key={ev.id}
                className={`cp-alert-item ${ev.kind === 'alert' ? (ev.severity || 'warning').toLowerCase() : ''}`}
              >
                <div className="cp-alert-item-top">
                  <span className={`cp-status-pill ${ev.kind === 'alert' ? 'cp-status-critical' : 'cp-status-normal'}`}>
                    {ev.kind === 'alert' ? 'ALERT PUSH' : 'VITALS STREAM'}
                  </span>
                  <small className="cp-muted-text">{new Date(ev.timestamp).toLocaleTimeString()}</small>
                </div>
                <p className="cp-alert-patient">{ev.title}</p>
                <p className="cp-alert-msg">{ev.detail}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
