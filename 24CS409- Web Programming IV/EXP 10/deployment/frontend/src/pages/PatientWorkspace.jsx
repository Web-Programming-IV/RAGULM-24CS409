import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardList,
  Droplets,
  FileBarChart2,
  HeartPulse,
  LayoutDashboard,
  Stethoscope,
  Thermometer,
  UserCircle
} from 'lucide-react';
import AppShellLayout from '../components/AppShellLayout';
import VitalsTrendCharts from '../components/VitalsTrendCharts';
import ClinicalReportsPanel from '../components/ClinicalReportsPanel';
import ProfilePage from './ProfilePage';
import { fetchPatientDashboard } from '../services/careService';

const PATIENT_NAV_ITEMS = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patient/readings', label: 'Health Readings', icon: Activity },
  { to: '/patient/history', label: 'Medical History', icon: ClipboardList },
  { to: '/patient/alerts', label: 'Alerts & Notifications', icon: Bell, showAlertBadge: true },
  { to: '/patient/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/patient/profile', label: 'Profile', icon: UserCircle }
];

function PatientDashboardOverview({ data, loading, error }) {
  if (loading && !data) {
    return (
      <div className="cp-center-state">
        <div className="cp-spinner" />
        <p>Loading your health telemetry...</p>
      </div>
    );
  }

  const patient = data?.patient;
  const vitals = patient?.latestVitals || {};
  const alerts = data?.alerts || [];
  const readings = data?.readings || [];

  return (
    <div className="cp-dashboard-stack">
      {error && (
        <div className="cp-alert cp-alert-error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      {patient && (
        <div className="cp-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <span className="cp-mono">{patient.patientId}</span>
            <h2 style={{ fontSize: '1.25rem', color: 'var(--cp-navy)', marginTop: 4 }}>
              Hello, {patient.name}
            </h2>
            <p className="cp-muted-text">
              {patient.ward} &bull; Condition: <strong>{patient.condition}</strong>
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div className="cp-sub-card" style={{ padding: '10px 14px' }}>
              <span className="cp-muted-text" style={{ display: 'block', fontSize: '0.75rem' }}>
                Assigned Physician
              </span>
              <strong>
                <Stethoscope size={14} style={{ marginRight: 5, verticalAlign: 'middle' }} />
                {patient.assignedDoctor?.name || 'Pending Assignment'}
              </strong>
            </div>
            <span className={`cp-status-pill cp-status-${(patient.monitoringStatus || 'Normal').toLowerCase()}`}>
              Status: {patient.monitoringStatus || 'Normal'}
            </span>
          </div>
        </div>
      )}

      <div className="cp-vitals-grid">
        <div className="cp-vital-card">
          <div className="cp-vital-top">
            <span className="cp-vital-label">Heart Rate</span>
            <HeartPulse size={20} className="cp-text-blue" />
          </div>
          <div className="cp-vital-value">
            <strong>{vitals.heartRate ?? '--'}</strong>
            <span>BPM</span>
          </div>
          <p className="cp-vital-range">Target range: 60–100 BPM</p>
        </div>

        <div className="cp-vital-card">
          <div className="cp-vital-top">
            <span className="cp-vital-label">SpO₂ Saturation</span>
            <Droplets size={20} className="cp-text-teal" />
          </div>
          <div className="cp-vital-value">
            <strong>{vitals.spo2 ?? '--'}</strong>
            <span>%</span>
          </div>
          <p className="cp-vital-range">Target range: 95–100%</p>
        </div>

        <div className="cp-vital-card">
          <div className="cp-vital-top">
            <span className="cp-vital-label">Body Temperature</span>
            <Thermometer size={20} className="cp-text-amber" />
          </div>
          <div className="cp-vital-value">
            <strong>{vitals.temperature ?? '--'}</strong>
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
              {vitals.systolicBP ?? '--'}/{vitals.diastolicBP ?? '--'}
            </strong>
            <span>mmHg</span>
          </div>
          <p className="cp-vital-range">Normal target: ~120/80 mmHg</p>
        </div>
      </div>

      <VitalsTrendCharts charts={data?.charts} />

      <div className="cp-lower-grid">
        <div className="cp-card">
          <div className="cp-card-header">
            <h3>Recent Vital Sign History</h3>
            <span className="cp-chip">{readings.length} Readings</span>
          </div>
          <div className="cp-table-responsive">
            <table className="cp-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Heart Rate</th>
                  <th>SpO₂</th>
                  <th>Temp</th>
                  <th>Blood Pressure</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {readings.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="cp-empty-cell">
                      No health readings recorded yet.
                    </td>
                  </tr>
                ) : (
                  [...readings].reverse().slice(0, 8).map((r) => (
                    <tr key={r._id}>
                      <td>{new Date(r.recordedAt).toLocaleString()}</td>
                      <td>{r.heartRate} BPM</td>
                      <td>{r.spo2}%</td>
                      <td>{r.temperature} °C</td>
                      <td>{r.bloodPressure} mmHg</td>
                      <td>
                        <span className={`cp-status-pill cp-status-${r.status.toLowerCase()}`}>
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="cp-card">
          <div className="cp-card-header">
            <h3>Health Notifications</h3>
            <span className="cp-chip cp-chip-red">
              {alerts.filter((a) => !a.acknowledged).length} Unread
            </span>
          </div>
          <div className="cp-alerts-list">
            {alerts.length === 0 ? (
              <div className="cp-empty-alerts">
                <CheckCircle2 size={28} className="cp-text-teal" />
                <p>No abnormal reading alerts on your account.</p>
              </div>
            ) : (
              alerts.slice(0, 5).map((al) => (
                <div
                  key={al._id}
                  className={`cp-alert-item ${
                    al.acknowledged ? 'acknowledged' : al.severity.toLowerCase()
                  }`}
                >
                  <div className="cp-alert-item-top">
                    <span className={`cp-status-pill cp-status-${al.severity.toLowerCase()}`}>
                      {al.type}
                    </span>
                    <strong className="cp-alert-metric">{al.metricValue}</strong>
                  </div>
                  <p className="cp-alert-msg">{al.message}</p>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function PatientWorkspace() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadPatientPortal = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await fetchPatientDashboard();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load your patient portal.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPatientPortal(false);
  }, [loadPatientPortal]);

  const patient = data?.patient;
  const readings = data?.readings || [];
  const alerts = data?.alerts || [];
  const reports = data?.reports || [];
  const activeAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <Routes>
      <Route
        element={
          <AppShellLayout
            title="CarePulse Patient Portal"
            subtitle="Personal vital signs, medical history & clinical reports"
            navItems={PATIENT_NAV_ITEMS}
            alertsRoute="/patient/alerts"
            activeAlertsCount={activeAlertsCount}
            onRefresh={() => loadPatientPortal(true)}
            refreshing={refreshing}
          />
        }
      >
        <Route
          path="dashboard"
          element={<PatientDashboardOverview data={data} loading={loading} error={error} />}
        />
        <Route
          path="readings"
          element={
            <div className="cp-card">
              <div className="cp-card-header">
                <h3>All Personal Health Readings ({readings.length})</h3>
              </div>
              <div className="cp-table-responsive">
                <table className="cp-table">
                  <thead>
                    <tr>
                      <th>Recorded At</th>
                      <th>Heart Rate</th>
                      <th>SpO₂</th>
                      <th>Temperature</th>
                      <th>Blood Pressure</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...readings].reverse().map((r) => (
                      <tr key={r._id}>
                        <td>{new Date(r.recordedAt).toLocaleString()}</td>
                        <td>{r.heartRate} BPM</td>
                        <td>{r.spo2}%</td>
                        <td>{r.temperature} °C</td>
                        <td>{r.bloodPressure} mmHg</td>
                        <td>
                          <span className={`cp-status-pill cp-status-${r.status.toLowerCase()}`}>
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          }
        />
        <Route
          path="history"
          element={
            <div className="cp-card">
              <div className="cp-card-header">
                <h3>My Documented Medical History</h3>
                <span className="cp-chip">Blood Group: {patient?.bloodGroup || '--'}</span>
              </div>
              {patient?.medicalHistory?.length ? (
                <ul className="cp-history-list">
                  {patient.medicalHistory.map((item, idx) => (
                    <li key={idx}>
                      <strong>
                        {item.condition} {item.diagnosedYear ? `(${item.diagnosedYear})` : ''}
                      </strong>
                      <p>{item.notes || 'Under routine clinical observation'}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cp-muted-text">No chronic conditions or past diagnoses recorded.</p>
              )}
            </div>
          }
        />
        <Route
          path="alerts"
          element={
            <div className="cp-card">
              <div className="cp-card-header">
                <h3>Personal Health Notifications</h3>
              </div>
              <div className="cp-alerts-list">
                {alerts.length === 0 ? (
                  <p className="cp-muted-text">No health notifications yet.</p>
                ) : (
                  alerts.map((al) => (
                    <div
                      key={al._id}
                      className={`cp-alert-item ${
                        al.acknowledged ? 'acknowledged' : al.severity.toLowerCase()
                      }`}
                    >
                      <div className="cp-alert-item-top">
                        <span className={`cp-status-pill cp-status-${al.severity.toLowerCase()}`}>
                          {al.type} ({al.severity})
                        </span>
                        <strong className="cp-alert-metric">{al.metricValue}</strong>
                      </div>
                      <p className="cp-alert-msg">{al.message}</p>
                      <span className="cp-muted-text" style={{ fontSize: '0.78rem' }}>
                        {al.acknowledged ? 'Reviewed by care team' : 'Pending care team review'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          }
        />
        <Route
          path="reports"
          element={<ClinicalReportsPanel initialReports={reports} canCreate={false} />}
        />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
    </Routes>
  );
}
