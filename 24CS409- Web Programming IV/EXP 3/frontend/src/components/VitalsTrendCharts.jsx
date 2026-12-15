import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

export default function VitalsTrendCharts({ charts }) {
  const heartRateHistory = charts?.heartRateHistory || [];
  const spo2History = charts?.spo2History || [];
  const temperatureHistory = charts?.temperatureHistory || [];
  const healthTrends = charts?.healthTrends || [];

  return (
    <div className="cp-charts-grid">
      <div className="cp-card cp-chart-card">
        <div className="cp-card-header">
          <h3>Heart Rate History (BPM)</h3>
          <span className="cp-chip">Cardiac Trend</span>
        </div>
        <div className="cp-chart-container">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={heartRateHistory}>
              <defs>
                <linearGradient id="cpHrGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0A66C2" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0A66C2" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} domain={['dataMin - 5', 'dataMax + 5']} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="heartRate"
                name="Heart Rate (BPM)"
                stroke="#0A66C2"
                strokeWidth={2.5}
                fill="url(#cpHrGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="cp-card cp-chart-card">
        <div className="cp-card-header">
          <h3>SpO₂ History (%)</h3>
          <span className="cp-chip cp-chip-teal">Oxygenation</span>
        </div>
        <div className="cp-chart-container">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={spo2History}>
              <defs>
                <linearGradient id="cpSpo2Grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0D9488" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0D9488" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} domain={[85, 100]} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="spo2"
                name="SpO₂ (%)"
                stroke="#0D9488"
                strokeWidth={2.5}
                fill="url(#cpSpo2Grad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="cp-card cp-chart-card">
        <div className="cp-card-header">
          <h3>Body Temperature History (°C)</h3>
          <span className="cp-chip cp-chip-amber">Thermal</span>
        </div>
        <div className="cp-chart-container">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={temperatureHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} domain={[35.5, 40]} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="temperature"
                name="Temperature (°C)"
                stroke="#D97706"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#D97706' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="cp-card cp-chart-card">
        <div className="cp-card-header">
          <h3>Health Trends Comparison</h3>
          <span className="cp-chip">Multi-Vital</span>
        </div>
        <div className="cp-chart-container">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={healthTrends}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
              <YAxis stroke="#64748B" fontSize={12} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="heartRate" name="Heart Rate" stroke="#0A66C2" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="spo2" name="SpO₂ (%)" stroke="#0D9488" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="systolicBP" name="Systolic BP" stroke="#6366F1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
