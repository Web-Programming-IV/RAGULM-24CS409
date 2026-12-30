import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Eye,
  HeartPulse,
  Search,
  Siren,
  Stethoscope,
  Thermometer,
  Users
} from 'lucide-react';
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
import { fetchAdminPatientDetails } from '../services/adminService';
import PatientDetailsModal from '../components/PatientDetailsModal';

export default function AdminDashboardPage({
  dashboardData,
  loading,
  error,
  onAcknowledgeAlert
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPatientDetail, setSelectedPatientDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const stats = dashboardData?.stats || {
    totalPatients: 0,
    totalDoctors: 0,
    activeMonitoring: 0,
    criticalAlerts: 0
  };
  const vitalSummary = dashboardData?.vitalSummary || {
    heartRate: 0,
    spo2: 0,
    temperature: 0,
    systolicBP: 0,
    diastolicBP: 0
  };
  const charts = dashboardData?.charts || {
    heartRateHistory: [],
    spo2History: [],
    temperatureHistory: [],
    healthTrends: []
  };
  const patients = dashboardData?.patients || [];
  const alerts = dashboardData?.alerts || [];
  const recentActivities = dashboardData?.recentActivities || [];

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const matchesStatus =
        statusFilter === 'All' || p.monitoringStatus === statusFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.patientId.toLowerCase().includes(q) ||
        p.assignedDoctor.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [patients, searchQuery, statusFilter]);

  const handleViewDetails = async (patientRow) => {
    setDetailLoading(true);
    setSelectedPatientDetail(null);
    try {
      const data = await fetchAdminPatientDetails(patientRow._id);
      setSelectedPatientDetail(data);
    } catch {
      // Fallback safely if detail lookup fails
      setSelectedPatientDetail({
        patient: {
          ...patientRow,
          assignedDoctor: { name: patientRow.assignedDoctor },
          latestVitals: {
            heartRate: patientRow.heartRate,
            spo2: patientRow.spo2,
            temperature: patientRow.temperature,
            systolicBP: Number(patientRow.bloodPressure?.split('/')[0] || 120),
            diastolicBP: Number(patientRow.bloodPressure?.split('/')[1] || 80)
          },
          medicalHistory: []
        },
        readings: [],
        alerts: []
      });
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading && !dashboardData) {
    return (
      <div className="cp-center-state">
        <div className="cp-spinner" />
        <p>Loading Admin Dashboard telemetry...</p>
      </div>
    );
  }

  return (
    <div className="cp-dashboard-stack">
      {error && (
        <div className="cp-alert cp-alert-error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* 1. Statistics Cards */}
      <section aria-label="Hospital Statistics">
        <div className="cp-stats-grid">
          <article className="cp-stat-card">
            <div className="cp-stat-icon cp-bg-blue">
              <Users size={22} />
            </div>
            <div className="cp-stat-info">
              <span>Total Patients</span>
              <strong>{stats.totalPatients}</strong>
              <small>Registered in CarePulse</small>
            </div>
          </article>

          <article className="cp-stat-card">
            <div className="cp-stat-icon cp-bg-teal">
              <Stethoscope size={22} />
            </div>
            <div className="cp-stat-info">
              <span>Total Doctors</span>
              <strong>{stats.totalDoctors}</strong>
              <small>Active clinical specialists</small>
            </div>
          </article>

          <article className="cp-stat-card">
            <div className="cp-stat-icon cp-bg-indigo">
              <Activity size={22} />
            </div>
            <div className="cp-stat-info">
              <span>Active Monitoring</span>
              <strong>{stats.activeMonitoring}</strong>
              <small>Live telemetry streams</small>
            </div>
          </article>

          <article className="cp-stat-card cp-stat-card-alert">
            <div className="cp-stat-icon cp-bg-red">
              <Siren size={22} />
            </div>
            <div className="cp-stat-info">
              <span>Critical Alerts</span>
              <strong>{stats.criticalAlerts}</strong>
              <small>Unacknowledged emergencies</small>
            </div>
          </article>
        </div>
      </section>

      {/* 2. Average Live Vital Signs Cards */}
      <section aria-label="Vital Signs Summary">
        <div className="cp-section-heading">
          <h2>Hospital Vital Signs Overview</h2>
          <span>Sample &amp; manually entered clinical vital averages across monitored beds</span>
        </div>

        <div className="cp-vitals-grid">
          <div className="cp-vital-card">
            <div className="cp-vital-top">
              <span className="cp-vital-label">Heart Rate</span>
              <HeartPulse size={20} className="cp-text-blue" />
            </div>
            <div className="cp-vital-value">
              <strong>{vitalSummary.heartRate}</strong>
              <span>BPM</span>
            </div>
            <p className="cp-vital-range">Normal range: 60–100 BPM</p>
          </div>

          <div className="cp-vital-card">
            <div className="cp-vital-top">
              <span className="cp-vital-label">SpO₂ Saturation</span>
              <Droplets size={20} className="cp-text-teal" />
            </div>
            <div className="cp-vital-value">
              <strong>{vitalSummary.spo2}</strong>
              <span>%</span>
            </div>
            <p className="cp-vital-range">Target oxygen: 95–100%</p>
          </div>

          <div className="cp-vital-card">
            <div className="cp-vital-top">
              <span className="cp-vital-label">Body Temperature</span>
              <Thermometer size={20} className="cp-text-amber" />
            </div>
            <div className="cp-vital-value">
              <strong>{vitalSummary.temperature}</strong>
              <span>°C</span>
            </div>
            <p className="cp-vital-range">Normal range: 36.1–37.5 °C</p>
          </div>

          <div className="cp-vital-card">
            <div className="cp-vital-top">
              <span className="cp-vital-label">Blood Pressure</span>
              <Activity size={20} className="cp-text-indigo" />
            </div>
            <div className="cp-vital-value">
              <strong>
                {vitalSummary.systolicBP}/{vitalSummary.diastolicBP}
              </strong>
              <span>mmHg</span>
            </div>
            <p className="cp-vital-range">Normal target: ~120/80 mmHg</p>
          </div>
        </div>
      </section>

      {/* 3. Recharts Clinical Analytics (4 Charts) */}
      <section aria-label="Clinical Telemetry Charts">
        <div className="cp-charts-grid">
          <div className="cp-card cp-chart-card">
            <div className="cp-card-header">
              <h3>Heart Rate History (BPM)</h3>
              <span className="cp-chip">Live Trend</span>
            </div>
            <div className="cp-chart-container">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={charts.heartRateHistory}>
                  <defs>
                    <linearGradient id="hrGradient" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#hrGradient)"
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
                <AreaChart data={charts.spo2History}>
                  <defs>
                    <linearGradient id="spo2Gradient" x1="0" y1="0" x2="0" y2="1">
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
                    fill="url(#spo2Gradient)"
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
                <LineChart data={charts.temperatureHistory}>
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
              <h3>Patient Health Trends</h3>
              <span className="cp-chip">Multi-Vital</span>
            </div>
            <div className="cp-chart-container">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={charts.healthTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="time" stroke="#64748B" fontSize={12} />
                  <YAxis stroke="#64748B" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="heartRate"
                    name="Heart Rate"
                    stroke="#0A66C2"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="spo2"
                    name="SpO₂ (%)"
                    stroke="#0D9488"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="systolicBP"
                    name="Systolic BP"
                    stroke="#6366F1"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Patient Monitoring Table & Alerts Side-by-Side / Stacked */}
      <section className="cp-lower-grid">
        {/* Patient Table */}
        <div className="cp-card cp-table-card">
          <div className="cp-card-header cp-table-controls">
            <div>
              <h3>Monitored Patients</h3>
              <p className="cp-card-sub">Real-time vital signs and status per patient</p>
            </div>

            <div className="cp-filter-group">
              <div className="cp-search-box">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Search patient ID or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                className="cp-select-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by monitoring status"
              >
                <option value="All">All Status</option>
                <option value="Normal">Normal</option>
                <option value="Warning">Warning</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          <div className="cp-table-responsive">
            <table className="cp-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Patient Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Heart Rate</th>
                  <th>SpO₂</th>
                  <th>Temp</th>
                  <th>Blood Pressure</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="cp-empty-cell">
                      No matching patient records found.
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map((p) => (
                    <tr key={p._id}>
                      <td className="cp-mono">{p.patientId}</td>
                      <td>
                        <div className="cp-patient-cell">
                          <strong>{p.name}</strong>
                          <small>{p.ward}</small>
                        </div>
                      </td>
                      <td>{p.age}</td>
                      <td>{p.gender}</td>
                      <td>{p.heartRate} BPM</td>
                      <td>{p.spo2}%</td>
                      <td>{p.temperature} °C</td>
                      <td>{p.bloodPressure} mmHg</td>
                      <td>
                        <span className={`cp-status-pill cp-status-${p.monitoringStatus.toLowerCase()}`}>
                          {p.monitoringStatus}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="cp-btn cp-btn-sm cp-btn-outline"
                          onClick={() => handleViewDetails(p)}
                        >
                          <Eye size={15} />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Alerts & Abnormal Readings Panel */}
        <aside className="cp-card cp-alerts-card">
          <div className="cp-card-header">
            <div>
              <h3>Abnormal Reading Alerts</h3>
              <p className="cp-card-sub">Heart rate, SpO₂, Temp &amp; BP warnings</p>
            </div>
            <span className="cp-chip cp-chip-red">
              {alerts.filter((a) => !a.acknowledged).length} Active
            </span>
          </div>

          <div className="cp-alerts-list">
            {alerts.length === 0 ? (
              <div className="cp-empty-alerts">
                <CheckCircle2 size={28} className="cp-text-teal" />
                <p>All patients are currently within normal thresholds.</p>
              </div>
            ) : (
              alerts.map((alert) => (
                <div
                  key={alert._id}
                  className={`cp-alert-item ${
                    alert.acknowledged
                      ? 'acknowledged'
                      : alert.severity === 'Critical'
                      ? 'critical'
                      : 'warning'
                  }`}
                >
                  <div className="cp-alert-item-top">
                    <span className={`cp-status-pill cp-status-${alert.severity.toLowerCase()}`}>
                      {alert.type}
                    </span>
                    <strong className="cp-alert-metric">{alert.metricValue}</strong>
                  </div>

                  <p className="cp-alert-patient">
                    {alert.patientName} <span className="cp-mono">({alert.patientCode})</span>
                  </p>
                  <p className="cp-alert-msg">{alert.message}</p>

                  <div className="cp-alert-actions">
                    {alert.acknowledged ? (
                      <span className="cp-ack-label">
                        <CheckCircle2 size={14} /> Acknowledged
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="cp-btn cp-btn-sm cp-btn-primary"
                        onClick={() => onAcknowledgeAlert(alert._id)}
                      >
                        Acknowledge
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </section>

      {/* 5. Recent System & Clinical Activities */}
      <section className="cp-card" aria-label="Recent Activities">
        <div className="cp-card-header">
          <div>
            <h3>Recent Clinical Activities</h3>
            <p className="cp-card-sub">Latest recorded vital readings, alerts, and reports</p>
          </div>
          <span className="cp-chip">{recentActivities.length} Events</span>
        </div>

        {recentActivities.length === 0 ? (
          <p className="cp-muted-text">No recent clinical activities recorded yet.</p>
        ) : (
          <div className="cp-activity-grid">
            {recentActivities.map((act) => (
              <div key={act.id} className="cp-activity-item">
                <div className="cp-sub-card-top">
                  <span className="cp-chip">{act.category}</span>
                  <small className="cp-muted-text">
                    {new Date(act.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </small>
                </div>
                <strong>{act.title}</strong>
                <p className="cp-muted-text">{act.detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {(detailLoading || selectedPatientDetail) && (
        <PatientDetailsModal
          detailData={selectedPatientDetail}
          loading={detailLoading}
          onClose={() => setSelectedPatientDetail(null)}
        />
      )}
    </div>
  );
}
