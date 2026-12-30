import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ClipboardList,
  Droplets,
  Eye,
  FileBarChart2,
  HeartPulse,
  LayoutDashboard,
  Plus,
  Siren,
  Thermometer,
  UserCircle,
  Users
} from 'lucide-react';
import AppShellLayout from '../components/AppShellLayout';
import VitalsTrendCharts from '../components/VitalsTrendCharts';
import PatientDetailsModal from '../components/PatientDetailsModal';
import ClinicalReportsPanel from '../components/ClinicalReportsPanel';
import {
  CreateReportModal,
  MedicalHistoryModal,
  RecordReadingModal
} from '../components/ClinicalActionModals';
import ProfilePage from './ProfilePage';
import {
  acknowledgeMonitoringAlert,
  addPatientMedicalHistory,
  createClinicalReport,
  fetchDoctorDashboard,
  fetchPatientById,
  recordHealthReading
} from '../services/careService';

const DOCTOR_NAV_ITEMS = [
  { to: '/doctor/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/doctor/patients', label: 'Assigned Patients', icon: Users },
  { to: '/doctor/monitoring', label: 'Health Monitoring', icon: Activity },
  { to: '/doctor/history', label: 'Medical History', icon: ClipboardList },
  { to: '/doctor/alerts', label: 'Alerts & Notifications', icon: Bell, showAlertBadge: true },
  { to: '/doctor/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/doctor/profile', label: 'Profile', icon: UserCircle }
];

function DoctorDashboardOverview({
  data,
  loading,
  error,
  onViewPatient,
  onRecordClick,
  onAcknowledgeAlert,
  onGenerateReportClick
}) {
  if (loading && !data) {
    return (
      <div className="cp-center-state">
        <div className="cp-spinner" />
        <p>Loading Doctor Portal...</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const patients = data?.patients || [];
  const alerts = data?.alerts || [];

  return (
    <div className="cp-dashboard-stack">
      {error && (
        <div className="cp-alert cp-alert-error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="cp-stats-grid">
        <article className="cp-stat-card">
          <div className="cp-stat-icon cp-bg-blue">
            <Users size={22} />
          </div>
          <div className="cp-stat-info">
            <span>Assigned Patients</span>
            <strong>{stats.assignedPatients ?? 0}</strong>
            <small>Under your clinical care</small>
          </div>
        </article>
        <article className="cp-stat-card">
          <div className="cp-stat-icon cp-bg-teal">
            <Activity size={22} />
          </div>
          <div className="cp-stat-info">
            <span>Active Monitoring</span>
            <strong>{stats.activeMonitoring ?? 0}</strong>
            <small>Tracked vital profiles</small>
          </div>
        </article>
        <article className="cp-stat-card cp-stat-card-alert">
          <div className="cp-stat-icon cp-bg-red">
            <Siren size={22} />
          </div>
          <div className="cp-stat-info">
            <span>Critical Alerts</span>
            <strong>{stats.criticalAlerts ?? 0}</strong>
            <small>{stats.activeAlerts ?? 0} total active alerts</small>
          </div>
        </article>
        <article className="cp-stat-card">
          <div className="cp-stat-icon cp-bg-indigo">
            <FileBarChart2 size={22} />
          </div>
          <div className="cp-stat-info">
            <span>Clinical Reports</span>
            <strong>{stats.reportsCount ?? 0}</strong>
            <small>Patient assessments</small>
          </div>
        </article>
      </div>

      <div className="cp-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3>Physician Quick Actions</h3>
          <p className="cp-card-sub">
            {data?.doctor?.specialization} &bull; {data?.doctor?.department}
          </p>
        </div>
        <div className="cp-action-row">
          <button
            type="button"
            className="cp-btn cp-btn-primary"
            onClick={() => onRecordClick(patients[0]?._id || '')}
            disabled={patients.length === 0}
          >
            <Plus size={16} />
            <span>Record Vital Reading</span>
          </button>
          <button
            type="button"
            className="cp-btn cp-btn-outline"
            onClick={onGenerateReportClick}
            disabled={patients.length === 0}
          >
            <FileBarChart2 size={16} />
            <span>Generate Report</span>
          </button>
        </div>
      </div>

      <VitalsTrendCharts charts={data?.charts} />

      <div className="cp-lower-grid">
        <div className="cp-card">
          <div className="cp-card-header">
            <h3>Assigned Patients Vitals</h3>
            <span className="cp-chip">{patients.length} Patients</span>
          </div>
          <div className="cp-table-responsive">
            <table className="cp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Heart Rate</th>
                  <th>SpO₂</th>
                  <th>Temp</th>
                  <th>BP</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {patients.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="cp-empty-cell">
                      No patients are currently assigned to you.
                    </td>
                  </tr>
                ) : (
                  patients.map((p) => (
                    <tr key={p._id}>
                      <td className="cp-mono">{p.patientId}</td>
                      <td>
                        <div className="cp-patient-cell">
                          <strong>{p.name}</strong>
                          <small>{p.ward}</small>
                        </div>
                      </td>
                      <td>{p.latestVitals?.heartRate} BPM</td>
                      <td>{p.latestVitals?.spo2}%</td>
                      <td>{p.latestVitals?.temperature} °C</td>
                      <td>
                        {p.latestVitals?.systolicBP}/{p.latestVitals?.diastolicBP} mmHg
                      </td>
                      <td>
                        <span className={`cp-status-pill cp-status-${p.monitoringStatus.toLowerCase()}`}>
                          {p.monitoringStatus}
                        </span>
                      </td>
                      <td>
                        <div className="cp-action-row">
                          <button
                            type="button"
                            className="cp-btn cp-btn-sm cp-btn-outline"
                            onClick={() => onViewPatient(p._id)}
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            className="cp-btn cp-btn-sm cp-btn-primary"
                            onClick={() => onRecordClick(p._id)}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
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
            <h3>Abnormal Reading Alerts</h3>
            <span className="cp-chip cp-chip-red">{stats.activeAlerts ?? 0} Active</span>
          </div>
          <div className="cp-alerts-list">
            {alerts.length === 0 ? (
              <div className="cp-empty-alerts">
                <CheckCircle2 size={28} className="cp-text-teal" />
                <p>No active alerts for your assigned patients.</p>
              </div>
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
                      {al.type}
                    </span>
                    <strong className="cp-alert-metric">{al.metricValue}</strong>
                  </div>
                  <p className="cp-alert-patient">
                    {al.patientName} <span className="cp-mono">({al.patientCode})</span>
                  </p>
                  <p className="cp-alert-msg">{al.message}</p>
                  <div className="cp-alert-actions">
                    {al.acknowledged ? (
                      <span className="cp-ack-label">
                        <CheckCircle2 size={14} /> Reviewed
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="cp-btn cp-btn-sm cp-btn-primary"
                        onClick={() => onAcknowledgeAlert(al._id)}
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
      </div>
    </div>
  );
}

export default function DoctorWorkspace() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [recordingPatientId, setRecordingPatientId] = useState(null);
  const [historyPatient, setHistoryPatient] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);

  const loadDoctorPortal = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await fetchDoctorDashboard();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load Doctor Portal.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDoctorPortal(false);
  }, [loadDoctorPortal]);

  const handleViewPatient = async (patientId) => {
    setDetailLoading(true);
    try {
      const detail = await fetchPatientById(patientId);
      setSelectedDetail(detail);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleRecordReading = async (payload) => {
    await recordHealthReading(payload);
    await loadDoctorPortal(true);
  };

  const handleAcknowledgeAlert = async (alertId) => {
    await acknowledgeMonitoringAlert(alertId);
    await loadDoctorPortal(true);
  };

  const handleAddHistory = async (patientId, payload) => {
    await addPatientMedicalHistory(patientId, payload);
    await loadDoctorPortal(true);
  };

  const handleCreateReport = async (payload) => {
    await createClinicalReport(payload);
    await loadDoctorPortal(true);
  };

  const patients = data?.patients || [];
  const alerts = data?.alerts || [];
  const reports = data?.reports || [];
  const activeAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <>
      <Routes>
        <Route
          element={
            <AppShellLayout
              title="CarePulse Physician Portal"
              subtitle={
                data?.doctor
                  ? `${data.doctor.name} • ${data.doctor.specialization}`
                  : 'Assigned patient vitals & clinical monitoring'
              }
              navItems={DOCTOR_NAV_ITEMS}
              alertsRoute="/doctor/alerts"
              activeAlertsCount={activeAlertsCount}
              onRefresh={() => loadDoctorPortal(true)}
              refreshing={refreshing}
            />
          }
        >
          <Route
            path="dashboard"
            element={
              <DoctorDashboardOverview
                data={data}
                loading={loading}
                error={error}
                onViewPatient={handleViewPatient}
                onRecordClick={(id) => setRecordingPatientId(id)}
                onAcknowledgeAlert={handleAcknowledgeAlert}
                onGenerateReportClick={() => setShowReportModal(true)}
              />
            }
          />
          <Route
            path="patients"
            element={
              <div className="cp-card">
                <div className="cp-card-header">
                  <h3>Assigned Patients ({patients.length})</h3>
                </div>
                <div className="cp-cards-grid-3">
                  {patients.map((p) => (
                    <div key={p._id} className="cp-sub-card">
                      <div className="cp-sub-card-top">
                        <span className="cp-mono">{p.patientId}</span>
                        <span className={`cp-status-pill cp-status-${p.monitoringStatus.toLowerCase()}`}>
                          {p.monitoringStatus}
                        </span>
                      </div>
                      <h4>{p.name}</h4>
                      <p className="cp-muted-text">
                        {p.age} yrs &bull; {p.gender} &bull; {p.bloodGroup}
                      </p>
                      <p className="cp-muted-text" style={{ marginBottom: 12 }}>
                        {p.condition}
                      </p>
                      <div className="cp-action-row">
                        <button
                          type="button"
                          className="cp-btn cp-btn-sm cp-btn-outline"
                          onClick={() => handleViewPatient(p._id)}
                        >
                          <Eye size={14} />
                          <span>Profile</span>
                        </button>
                        <button
                          type="button"
                          className="cp-btn cp-btn-sm cp-btn-primary"
                          onClick={() => setRecordingPatientId(p._id)}
                        >
                          <Plus size={14} />
                          <span>Vitals</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            }
          />
          <Route
            path="monitoring"
            element={
              <div className="cp-card">
                <div className="cp-card-header">
                  <div>
                    <h3>Patient Vital Monitoring</h3>
                    <p className="cp-card-sub">Log observed vital signs and inspect abnormal flags.</p>
                  </div>
                  <button
                    type="button"
                    className="cp-btn cp-btn-primary"
                    onClick={() => setRecordingPatientId(patients[0]?._id || '')}
                    disabled={patients.length === 0}
                  >
                    <Plus size={16} />
                    <span>Record Reading</span>
                  </button>
                </div>
                <div className="cp-cards-grid-3">
                  {patients.map((p) => (
                    <div key={p._id} className="cp-sub-card">
                      <div className="cp-sub-card-top">
                        <span className="cp-mono">{p.patientId}</span>
                        <span className={`cp-status-pill cp-status-${p.monitoringStatus.toLowerCase()}`}>
                          {p.monitoringStatus}
                        </span>
                      </div>
                      <h4>{p.name}</h4>
                      <div className="cp-telemetry-mini-grid" style={{ margin: '10px 0 12px' }}>
                        <div>
                          <HeartPulse size={15} className="cp-text-blue" />
                          <span>{p.latestVitals?.heartRate} BPM</span>
                        </div>
                        <div>
                          <Droplets size={15} className="cp-text-teal" />
                          <span>{p.latestVitals?.spo2}% SpO₂</span>
                        </div>
                        <div>
                          <Thermometer size={15} className="cp-text-amber" />
                          <span>{p.latestVitals?.temperature} °C</span>
                        </div>
                        <div>
                          <Activity size={15} className="cp-text-indigo" />
                          <span>
                            {p.latestVitals?.systolicBP}/{p.latestVitals?.diastolicBP}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="cp-btn cp-btn-sm cp-btn-outline cp-btn-full"
                        onClick={() => setRecordingPatientId(p._id)}
                      >
                        <Plus size={14} />
                        <span>Enter New Reading</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            }
          />
          <Route
            path="history"
            element={
              <div className="cp-card">
                <div className="cp-card-header">
                  <h3>Medical History Management</h3>
                </div>
                <div className="cp-cards-grid-2">
                  {patients.map((p) => (
                    <div key={p._id} className="cp-sub-card">
                      <div className="cp-sub-card-top">
                        <h4>
                          {p.name} <span className="cp-mono">({p.patientId})</span>
                        </h4>
                        <button
                          type="button"
                          className="cp-btn cp-btn-sm cp-btn-primary"
                          onClick={() => setHistoryPatient(p)}
                        >
                          <Plus size={14} />
                          <span>Add Entry</span>
                        </button>
                      </div>
                      {p.medicalHistory?.length ? (
                        <ul className="cp-history-list" style={{ marginTop: 10 }}>
                          {p.medicalHistory.map((mh, i) => (
                            <li key={i}>
                              <strong>
                                {mh.condition} {mh.diagnosedYear ? `(${mh.diagnosedYear})` : ''}
                              </strong>
                              <p>{mh.notes || 'Recorded in clinical chart'}</p>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="cp-muted-text" style={{ marginTop: 8 }}>
                          No medical history entries recorded yet.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            }
          />
          <Route
            path="alerts"
            element={
              <div className="cp-card">
                <div className="cp-card-header">
                  <h3>Patient Alerts &amp; Notifications</h3>
                  <span className="cp-chip cp-chip-red">{activeAlertsCount} Active</span>
                </div>
                <div className="cp-alerts-list">
                  {alerts.map((al) => (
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
                      <p className="cp-alert-patient">
                        {al.patientName} <span className="cp-mono">({al.patientCode})</span>
                      </p>
                      <p className="cp-alert-msg">{al.message}</p>
                      <div className="cp-alert-actions">
                        {al.acknowledged ? (
                          <span className="cp-ack-label">
                            <CheckCircle2 size={14} /> Reviewed
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="cp-btn cp-btn-sm cp-btn-primary"
                            onClick={() => handleAcknowledgeAlert(al._id)}
                          >
                            Acknowledge Alert
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            }
          />
          <Route
            path="reports"
            element={
              <ClinicalReportsPanel
                initialReports={reports}
                patients={patients}
                canCreate
                onCreateReport={handleCreateReport}
              />
            }
          />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Routes>

      {(detailLoading || selectedDetail) && (
        <PatientDetailsModal
          detailData={selectedDetail}
          loading={detailLoading}
          onClose={() => setSelectedDetail(null)}
        />
      )}

      {recordingPatientId !== null && (
        <RecordReadingModal
          patients={patients}
          initialPatientId={recordingPatientId}
          onSubmit={handleRecordReading}
          onClose={() => setRecordingPatientId(null)}
        />
      )}

      {historyPatient && (
        <MedicalHistoryModal
          patient={historyPatient}
          onSubmit={handleAddHistory}
          onClose={() => setHistoryPatient(null)}
        />
      )}

      {showReportModal && (
        <CreateReportModal
          patients={patients}
          onSubmit={handleCreateReport}
          onClose={() => setShowReportModal(false)}
        />
      )}
    </>
  );
}
