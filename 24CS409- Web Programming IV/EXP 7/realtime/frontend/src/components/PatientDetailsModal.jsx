import {
  Activity,
  Droplets,
  HeartPulse,
  Stethoscope,
  Thermometer,
  User,
  X
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

export default function PatientDetailsModal({ detailData, loading, onClose }) {
  if (!loading && !detailData) return null;

  const patient = detailData?.patient;
  const readings = detailData?.readings || [];
  const alerts = detailData?.alerts || [];

  return (
    <div className="cp-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="patient-modal-title">
      <div className="cp-modal-card cp-modal-lg">
        <div className="cp-modal-header">
          <div className="cp-modal-title-group">
            <div className="cp-modal-icon-circle">
              <User size={20} />
            </div>
            <div>
              <h3 id="patient-modal-title">
                {loading ? 'Loading Patient Details...' : `${patient.name} (${patient.patientId})`}
              </h3>
              {!loading && (
                <p className="cp-modal-subtitle">
                  {patient.age} yrs &bull; {patient.gender} &bull; Blood Group {patient.bloodGroup} &bull; {patient.ward}
                </p>
              )}
            </div>
          </div>

          <button type="button" className="cp-icon-btn" onClick={onClose} aria-label="Close patient modal">
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="cp-modal-loading">
            <div className="cp-spinner" />
            <p>Fetching telemetry &amp; medical history...</p>
          </div>
        ) : (
          <div className="cp-modal-body">
            {/* Key Metadata */}
            <div className="cp-detail-meta-grid">
              <div className="cp-detail-meta-item">
                <span>Monitoring Status</span>
                <strong className={`cp-status-pill cp-status-${patient.monitoringStatus?.toLowerCase()}`}>
                  {patient.monitoringStatus}
                </strong>
              </div>
              <div className="cp-detail-meta-item">
                <span>Assigned Doctor</span>
                <strong>
                  <Stethoscope size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
                  {patient.assignedDoctor?.name || 'Unassigned'}
                </strong>
              </div>
              <div className="cp-detail-meta-item">
                <span>Primary Condition</span>
                <strong>{patient.condition}</strong>
              </div>
            </div>

            {/* Latest Vitals Row */}
            <div className="cp-detail-vitals-grid">
              <div className="cp-mini-vital">
                <HeartPulse size={18} className="cp-text-blue" />
                <div>
                  <span>Heart Rate</span>
                  <strong>{patient.latestVitals?.heartRate} BPM</strong>
                </div>
              </div>
              <div className="cp-mini-vital">
                <Droplets size={18} className="cp-text-teal" />
                <div>
                  <span>SpO₂</span>
                  <strong>{patient.latestVitals?.spo2}%</strong>
                </div>
              </div>
              <div className="cp-mini-vital">
                <Thermometer size={18} className="cp-text-amber" />
                <div>
                  <span>Temperature</span>
                  <strong>{patient.latestVitals?.temperature} °C</strong>
                </div>
              </div>
              <div className="cp-mini-vital">
                <Activity size={18} className="cp-text-indigo" />
                <div>
                  <span>Blood Pressure</span>
                  <strong>
                    {patient.latestVitals?.systolicBP}/{patient.latestVitals?.diastolicBP} mmHg
                  </strong>
                </div>
              </div>
            </div>

            {/* Patient Vitals Trend Chart */}
            {readings.length > 0 && (
              <div className="cp-detail-section">
                <h4>Recent Vital Trend (Heart Rate &amp; SpO₂)</h4>
                <div className="cp-mini-chart-box">
                  <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={readings}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
                      <YAxis stroke="#64748B" fontSize={12} />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="heartRate"
                        name="Heart Rate (BPM)"
                        stroke="#0A66C2"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="spo2"
                        name="SpO₂ (%)"
                        stroke="#0D9488"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Medical History & Alerts */}
            <div className="cp-detail-two-col">
              <div className="cp-detail-section">
                <h4>Medical History</h4>
                {patient.medicalHistory?.length ? (
                  <ul className="cp-history-list">
                    {patient.medicalHistory.map((item, idx) => (
                      <li key={idx}>
                        <strong>
                          {item.condition} {item.diagnosedYear ? `(${item.diagnosedYear})` : ''}
                        </strong>
                        <p>{item.notes || 'Under ongoing clinical review'}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="cp-muted-text">No chronic conditions recorded.</p>
                )}
              </div>

              <div className="cp-detail-section">
                <h4>Recent Patient Alerts</h4>
                {alerts.length ? (
                  <ul className="cp-history-list">
                    {alerts.map((al) => (
                      <li key={al._id}>
                        <div className="cp-alert-line">
                          <strong>{al.type}</strong>
                          <span className={`cp-status-pill cp-status-${al.severity.toLowerCase()}`}>
                            {al.metricValue}
                          </span>
                        </div>
                        <p>{al.message}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="cp-muted-text">No recent alerts for this patient.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
