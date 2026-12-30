import { Activity, Radio, Wifi, WifiOff } from 'lucide-react';

export default function LiveTelemetryBanner({
  connected,
  connectedClients,
  latestPulse,
  onSimulatePulse
}) {
  return (
    <div
      className="cp-card"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 12,
        marginBottom: 16
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className={`cp-stat-icon ${connected ? 'cp-bg-teal' : 'cp-bg-red'}`}>
          {connected ? <Wifi size={20} /> : <WifiOff size={20} />}
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <strong>WebSocket Telemetry Stream</strong>
            <span className={`cp-status-pill ${connected ? 'cp-status-normal' : 'cp-status-critical'}`}>
              {connected ? 'Live Connected' : 'Disconnected'}
            </span>
            <span className="cp-chip">{connectedClients} Active Client(s)</span>
          </div>
          <p className="cp-muted-text" style={{ marginTop: 2 }}>
            {latestPulse
              ? `Last stream: ${latestPulse.patientName} — ${latestPulse.heartRate} BPM, ${latestPulse.spo2}% SpO₂ (${latestPulse.source})`
              : 'Listening for real-time vitals:update and alert:new events via Socket.IO.'}
          </p>
        </div>
      </div>

      {onSimulatePulse && (
        <button type="button" className="cp-btn cp-btn-primary" onClick={onSimulatePulse}>
          <Radio size={16} />
          <span>Emit Live Pulse</span>
          <Activity size={15} />
        </button>
      )}
    </div>
  );
}
