import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  Bell,
  CheckCircle2,
  ClipboardList,
  Droplets,
  Edit3,
  Eye,
  FileBarChart2,
  HeartPulse,
  Plus,
  Save,
  Stethoscope,
  Thermometer,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { fetchAdminPatientDetails } from '../services/adminService';
import PatientDetailsModal from '../components/PatientDetailsModal';
import ClinicalReportsPanel from '../components/ClinicalReportsPanel';
import {
  MedicalHistoryModal,
  RecordReadingModal
} from '../components/ClinicalActionModals';

export function AdminPatientsView({
  patients,
  doctors,
  onCreatePatient,
  onUpdatePatient,
  onDeletePatient
}) {
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: 'Password123!',
    age: 35,
    gender: 'Other',
    bloodGroup: 'O+',
    phone: '',
    ward: 'General Ward - Bed 01',
    condition: 'Routine Vital Monitoring',
    assignedDoctor: ''
  });

  const openCreate = () => {
    setFormError('');
    setEditingId(null);
    setForm({
      name: '',
      email: '',
      password: 'Password123!',
      age: 35,
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '',
      ward: 'General Ward - Bed 01',
      condition: 'Routine Vital Monitoring',
      assignedDoctor: doctors[0]?._id || ''
    });
    setModalMode('create');
  };

  const openEdit = (p) => {
    setFormError('');
    setEditingId(p._id);
    const matchedDoc = doctors.find((d) => d.name === p.assignedDoctor);
    setForm({
      name: p.name,
      email: p.email,
      password: '',
      age: p.age,
      gender: p.gender,
      bloodGroup: p.bloodGroup || 'O+',
      phone: p.phone || '',
      ward: p.ward || '',
      condition: p.condition || '',
      assignedDoctor: matchedDoc?._id || ''
    });
    setModalMode('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (modalMode === 'create') {
        await onCreatePatient(form);
      } else {
        await onUpdatePatient(editingId, {
          name: form.name,
          age: form.age,
          gender: form.gender,
          bloodGroup: form.bloodGroup,
          phone: form.phone,
          ward: form.ward,
          condition: form.condition,
          assignedDoctor: form.assignedDoctor || null
        });
      }
      setModalMode(null);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Unable to save patient record.');
    } finally {
      setSaving(false);
    }
  };

  const openDetails = async (patientId) => {
    setDetailLoading(true);
    try {
      const data = await fetchAdminPatientDetails(patientId);
      setSelectedDetail(data);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div className="cp-card">
      <div className="cp-card-header">
        <div>
          <h3>
            <Users size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Patient Management ({patients.length})
          </h3>
          <p className="cp-card-sub">Add, edit, assign doctors, or remove patient records.</p>
        </div>
        <button type="button" className="cp-btn cp-btn-primary" onClick={openCreate}>
          <Plus size={16} />
          <span>Add Patient</span>
        </button>
      </div>

      <div className="cp-table-responsive">
        <table className="cp-table">
          <thead>
            <tr>
              <th>Patient ID</th>
              <th>Name</th>
              <th>Age / Gender</th>
              <th>Assigned Doctor</th>
              <th>Ward</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p._id}>
                <td className="cp-mono">{p.patientId}</td>
                <td>
                  <div className="cp-patient-cell">
                    <strong>{p.name}</strong>
                    <small>{p.email}</small>
                  </div>
                </td>
                <td>
                  {p.age} / {p.gender}
                </td>
                <td>{p.assignedDoctor}</td>
                <td>{p.ward}</td>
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
                      onClick={() => openDetails(p._id)}
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      type="button"
                      className="cp-btn cp-btn-sm cp-btn-secondary"
                      onClick={() => openEdit(p)}
                      aria-label={`Edit ${p.name}`}
                    >
                      <Edit3 size={14} />
                    </button>
                    <button
                      type="button"
                      className="cp-btn cp-btn-sm cp-btn-danger-soft"
                      onClick={() => {
                        if (window.confirm(`Delete patient ${p.name}? This removes all linked readings and alerts.`)) {
                          onDeletePatient(p._id);
                        }
                      }}
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalMode && (
        <div className="cp-modal-backdrop" role="dialog" aria-modal="true">
          <div className="cp-modal-card cp-modal-sm">
            <div className="cp-modal-header">
              <h3>{modalMode === 'create' ? 'Add New Patient' : 'Edit Patient'}</h3>
              <button type="button" className="cp-icon-btn" onClick={() => setModalMode(null)}>
                <X size={18} />
              </button>
            </div>
            {formError && (
              <div className="cp-alert cp-alert-error" style={{ marginBottom: 12 }}>
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="cp-auth-form">
              <div className="cp-form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  className="cp-plain-input"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              {modalMode === 'create' && (
                <div className="cp-form-grid-2">
                  <div className="cp-form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      className="cp-plain-input"
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="cp-form-group">
                    <label>Initial Password</label>
                    <input
                      type="password"
                      className="cp-plain-input"
                      value={form.password}
                      onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              )}
              <div className="cp-form-grid-3">
                <div className="cp-form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    className="cp-plain-input"
                    value={form.age}
                    onChange={(e) => setForm((prev) => ({ ...prev, age: e.target.value }))}
                    required
                  />
                </div>
                <div className="cp-form-group">
                  <label>Gender</label>
                  <select
                    className="cp-plain-input"
                    value={form.gender}
                    onChange={(e) => setForm((prev) => ({ ...prev, gender: e.target.value }))}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="cp-form-group">
                  <label>Blood Group</label>
                  <select
                    className="cp-plain-input"
                    value={form.bloodGroup}
                    onChange={(e) => setForm((prev) => ({ ...prev, bloodGroup: e.target.value }))}
                  >
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>
              <div className="cp-form-grid-2">
                <div className="cp-form-group">
                  <label>Ward / Bed</label>
                  <input
                    type="text"
                    className="cp-plain-input"
                    value={form.ward}
                    onChange={(e) => setForm((prev) => ({ ...prev, ward: e.target.value }))}
                  />
                </div>
                <div className="cp-form-group">
                  <label>Assigned Doctor</label>
                  <select
                    className="cp-plain-input"
                    value={form.assignedDoctor}
                    onChange={(e) => setForm((prev) => ({ ...prev, assignedDoctor: e.target.value }))}
                  >
                    <option value="">Unassigned</option>
                    {doctors.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} ({d.specialization})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="cp-form-group">
                <label>Primary Condition</label>
                <input
                  type="text"
                  className="cp-plain-input"
                  value={form.condition}
                  onChange={(e) => setForm((prev) => ({ ...prev, condition: e.target.value }))}
                />
              </div>
              <div className="cp-modal-actions">
                <button type="button" className="cp-btn cp-btn-secondary" onClick={() => setModalMode(null)}>
                  Cancel
                </button>
                <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : modalMode === 'create' ? 'Create Patient' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {(detailLoading || selectedDetail) && (
        <PatientDetailsModal
          detailData={selectedDetail}
          loading={detailLoading}
          onClose={() => setSelectedDetail(null)}
        />
      )}
    </div>
  );
}

export function AdminDoctorsView({ doctors, onCreateDoctor, onUpdateDoctor, onDeleteDoctor }) {
  const [modalMode, setModalMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: 'Password123!',
    phone: '',
    specialization: 'Cardiology',
    department: 'Cardiac ICU',
    experienceYears: 5,
    status: 'On Duty'
  });

  const openCreate = () => {
    setFormError('');
    setEditingId(null);
    setForm({
      name: '',
      email: '',
      password: 'Password123!',
      phone: '',
      specialization: 'Cardiology',
      department: 'Cardiac ICU',
      experienceYears: 5,
      status: 'On Duty'
    });
    setModalMode('create');
  };

  const openEdit = (doc) => {
    setFormError('');
    setEditingId(doc._id);
    setForm({
      name: doc.name,
      email: doc.email,
      password: '',
      phone: doc.phone || '',
      specialization: doc.specialization,
      department: doc.department,
      experienceYears: doc.experienceYears,
      status: doc.status
    });
    setModalMode('edit');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (modalMode === 'create') {
        await onCreateDoctor(form);
      } else {
        await onUpdateDoctor(editingId, {
          name: form.name,
          phone: form.phone,
          specialization: form.specialization,
          department: form.department,
          experienceYears: form.experienceYears,
          status: form.status
        });
      }
      setModalMode(null);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Unable to save doctor record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cp-card">
      <div className="cp-card-header">
        <div>
          <h3>
            <Stethoscope size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Doctor Management ({doctors.length})
          </h3>
          <p className="cp-card-sub">Add, edit, update duty status, or remove medical staff.</p>
        </div>
        <button type="button" className="cp-btn cp-btn-primary" onClick={openCreate}>
          <Plus size={16} />
          <span>Add Doctor</span>
        </button>
      </div>

      <div className="cp-cards-grid-3">
        {doctors.map((doc) => (
          <div key={doc._id} className="cp-sub-card">
            <div className="cp-sub-card-top">
              <span className="cp-mono">{doc.doctorId}</span>
              <span className="cp-status-pill cp-status-normal">{doc.status}</span>
            </div>
            <h4>{doc.name}</h4>
            <p className="cp-text-blue" style={{ fontWeight: 600, marginBottom: 6 }}>
              {doc.specialization}
            </p>
            <p className="cp-muted-text">Department: {doc.department}</p>
            <p className="cp-muted-text">Experience: {doc.experienceYears} years</p>
            <p className="cp-muted-text">
              Assigned Patients: <strong>{doc.assignedPatientsCount ?? 0}</strong>
            </p>
            <p className="cp-muted-text" style={{ marginBottom: 12 }}>
              {doc.email}
            </p>
            <div className="cp-action-row">
              <button
                type="button"
                className="cp-btn cp-btn-sm cp-btn-secondary"
                onClick={() => openEdit(doc)}
              >
                <Edit3 size={14} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="cp-btn cp-btn-sm cp-btn-danger-soft"
                onClick={() => {
                  if (window.confirm(`Delete ${doc.name}? Their patients will become unassigned.`)) {
                    onDeleteDoctor(doc._id);
                  }
                }}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalMode && (
        <div className="cp-modal-backdrop" role="dialog" aria-modal="true">
          <div className="cp-modal-card cp-modal-sm">
            <div className="cp-modal-header">
              <h3>{modalMode === 'create' ? 'Add New Doctor' : 'Edit Doctor'}</h3>
              <button type="button" className="cp-icon-btn" onClick={() => setModalMode(null)}>
                <X size={18} />
              </button>
            </div>
            {formError && (
              <div className="cp-alert cp-alert-error" style={{ marginBottom: 12 }}>
                <AlertCircle size={16} />
                <span>{formError}</span>
              </div>
            )}
            <form onSubmit={handleSubmit} className="cp-auth-form">
              <div className="cp-form-group">
                <label>Doctor Name</label>
                <input
                  type="text"
                  className="cp-plain-input"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>
              {modalMode === 'create' && (
                <div className="cp-form-grid-2">
                  <div className="cp-form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      className="cp-plain-input"
                      value={form.email}
                      onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="cp-form-group">
                    <label>Initial Password</label>
                    <input
                      type="password"
                      className="cp-plain-input"
                      value={form.password}
                      onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                      required
                    />
                  </div>
                </div>
              )}
              <div className="cp-form-grid-2">
                <div className="cp-form-group">
                  <label>Specialization</label>
                  <input
                    type="text"
                    className="cp-plain-input"
                    value={form.specialization}
                    onChange={(e) => setForm((prev) => ({ ...prev, specialization: e.target.value }))}
                  />
                </div>
                <div className="cp-form-group">
                  <label>Department</label>
                  <input
                    type="text"
                    className="cp-plain-input"
                    value={form.department}
                    onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                  />
                </div>
              </div>
              <div className="cp-form-grid-2">
                <div className="cp-form-group">
                  <label>Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    className="cp-plain-input"
                    value={form.experienceYears}
                    onChange={(e) => setForm((prev) => ({ ...prev, experienceYears: e.target.value }))}
                  />
                </div>
                <div className="cp-form-group">
                  <label>Status</label>
                  <select
                    className="cp-plain-input"
                    value={form.status}
                    onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                  >
                    <option value="Available">Available</option>
                    <option value="On Duty">On Duty</option>
                    <option value="In Consultation">In Consultation</option>
                    <option value="Off Duty">Off Duty</option>
                  </select>
                </div>
              </div>
              <div className="cp-modal-actions">
                <button type="button" className="cp-btn cp-btn-secondary" onClick={() => setModalMode(null)}>
                  Cancel
                </button>
                <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : modalMode === 'create' ? 'Create Doctor' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminLiveMonitoringView({ patients, onRecordReading }) {
  const [recordingPatientId, setRecordingPatientId] = useState(null);

  return (
    <div className="cp-card">
      <div className="cp-card-header">
        <div>
          <h3>
            <Activity size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Health Monitoring &amp; Vital Entry
          </h3>
          <p className="cp-card-sub">
            Sample &amp; manually entered clinical vital signs with automatic threshold alert checks.
          </p>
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
            <p className="cp-muted-text" style={{ marginBottom: 12 }}>
              {p.ward}
            </p>
            <div className="cp-telemetry-mini-grid" style={{ marginBottom: 12 }}>
              <div>
                <HeartPulse size={15} className="cp-text-blue" />
                <span>{p.heartRate} BPM</span>
              </div>
              <div>
                <Droplets size={15} className="cp-text-teal" />
                <span>{p.spo2}% SpO₂</span>
              </div>
              <div>
                <Thermometer size={15} className="cp-text-amber" />
                <span>{p.temperature} °C</span>
              </div>
              <div>
                <Activity size={15} className="cp-text-indigo" />
                <span>{p.bloodPressure}</span>
              </div>
            </div>
            <button
              type="button"
              className="cp-btn cp-btn-sm cp-btn-outline cp-btn-full"
              onClick={() => setRecordingPatientId(p._id)}
            >
              <Plus size={14} />
              <span>Log New Vitals</span>
            </button>
          </div>
        ))}
      </div>

      {recordingPatientId !== null && (
        <RecordReadingModal
          patients={patients}
          initialPatientId={recordingPatientId}
          onSubmit={onRecordReading}
          onClose={() => setRecordingPatientId(null)}
        />
      )}
    </div>
  );
}

export function AdminHealthRecordsView({ patients, onAddMedicalHistory }) {
  const [historyPatient, setHistoryPatient] = useState(null);

  return (
    <div className="cp-card">
      <div className="cp-card-header">
        <div>
          <h3>
            <ClipboardList size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Patient Health Records &amp; Medical History
          </h3>
          <p className="cp-card-sub">Clinical conditions, blood groups, and medical history updates.</p>
        </div>
      </div>

      <div className="cp-table-responsive">
        <table className="cp-table">
          <thead>
            <tr>
              <th>Patient ID</th>
              <th>Name</th>
              <th>Blood Group</th>
              <th>Primary Condition</th>
              <th>Assigned Doctor</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => (
              <tr key={p._id}>
                <td className="cp-mono">{p.patientId}</td>
                <td>{p.name}</td>
                <td>{p.bloodGroup}</td>
                <td>{p.condition}</td>
                <td>{p.assignedDoctor}</td>
                <td>
                  <span className={`cp-status-pill cp-status-${p.monitoringStatus.toLowerCase()}`}>
                    {p.monitoringStatus}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="cp-btn cp-btn-sm cp-btn-outline"
                    onClick={() => setHistoryPatient(p)}
                  >
                    <Plus size={14} />
                    <span>Add History</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {historyPatient && (
        <MedicalHistoryModal
          patient={historyPatient}
          onSubmit={onAddMedicalHistory}
          onClose={() => setHistoryPatient(null)}
        />
      )}
    </div>
  );
}

export function AdminAlertsView({ alerts, onAcknowledgeAlert }) {
  return (
    <div className="cp-card">
      <div className="cp-card-header">
        <div>
          <h3>
            <Bell size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Alerts &amp; Clinical Notifications
          </h3>
          <p className="cp-card-sub">Warnings for high heart rate, low SpO₂, fever, and abnormal BP.</p>
        </div>
        <span className="cp-chip cp-chip-red">
          {alerts.filter((a) => !a.acknowledged).length} Unacknowledged
        </span>
      </div>

      <div className="cp-alerts-list">
        {alerts.map((alert) => (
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
                {alert.type} ({alert.severity})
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
                  Acknowledge Alert
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminReportsView({ reports, patients, onCreateReport }) {
  return (
    <ClinicalReportsPanel
      initialReports={reports}
      patients={patients}
      canCreate
      onCreateReport={onCreateReport}
    />
  );
}

export function AdminSettingsView({ settings, onSaveSettings }) {
  const [formState, setFormState] = useState({
    hospitalName: settings?.hospitalName || 'CarePulse Medical Center',
    highHeartRateThreshold: settings?.highHeartRateThreshold ?? 100,
    lowHeartRateThreshold: settings?.lowHeartRateThreshold ?? 55,
    lowSpo2Threshold: settings?.lowSpo2Threshold ?? 94,
    highTemperatureThreshold: settings?.highTemperatureThreshold ?? 37.8,
    highSystolicBPThreshold: settings?.highSystolicBPThreshold ?? 140,
    highDiastolicBPThreshold: settings?.highDiastolicBPThreshold ?? 90,
    autoRefreshSeconds: settings?.autoRefreshSeconds ?? 30,
    emailAlertsEnabled: settings?.emailAlertsEnabled ?? true
  });
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      await onSaveSettings(formState);
      setStatusMsg('Alert thresholds and system settings saved to MongoDB.');
    } catch (err) {
      setStatusMsg(err.response?.data?.message || 'Unable to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cp-card">
      <div className="cp-card-header">
        <div>
          <h3>Application &amp; Alert Threshold Settings</h3>
          <p className="cp-card-sub">Configure vital sign alert triggers and telemetry refresh interval.</p>
        </div>
      </div>

      {statusMsg && (
        <div className="cp-alert cp-alert-success" style={{ marginBottom: 16 }}>
          <CheckCircle2 size={16} />
          <span>{statusMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="cp-settings-form">
        <div className="cp-form-grid-2">
          <div className="cp-form-group">
            <label htmlFor="set-hospital">Facility Name</label>
            <input
              id="set-hospital"
              name="hospitalName"
              type="text"
              className="cp-plain-input"
              value={formState.hospitalName}
              onChange={handleChange}
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="set-refresh">Telemetry Refresh Interval (seconds)</label>
            <input
              id="set-refresh"
              name="autoRefreshSeconds"
              type="number"
              className="cp-plain-input"
              value={formState.autoRefreshSeconds}
              onChange={handleChange}
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="set-hr-high">High Heart Rate Threshold (BPM)</label>
            <input
              id="set-hr-high"
              name="highHeartRateThreshold"
              type="number"
              className="cp-plain-input"
              value={formState.highHeartRateThreshold}
              onChange={handleChange}
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="set-spo2-low">Low SpO₂ Threshold (%)</label>
            <input
              id="set-spo2-low"
              name="lowSpo2Threshold"
              type="number"
              className="cp-plain-input"
              value={formState.lowSpo2Threshold}
              onChange={handleChange}
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="set-temp-high">High Body Temperature (°C)</label>
            <input
              id="set-temp-high"
              name="highTemperatureThreshold"
              type="number"
              step="0.1"
              className="cp-plain-input"
              value={formState.highTemperatureThreshold}
              onChange={handleChange}
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="set-bp-high">High Systolic BP Threshold (mmHg)</label>
            <input
              id="set-bp-high"
              name="highSystolicBPThreshold"
              type="number"
              className="cp-plain-input"
              value={formState.highSystolicBPThreshold}
              onChange={handleChange}
            />
          </div>
        </div>

        <label className="cp-checkbox-label" style={{ marginTop: 12 }}>
          <input
            type="checkbox"
            name="emailAlertsEnabled"
            checked={formState.emailAlertsEnabled}
            onChange={handleChange}
          />
          <span>Enable automatic email notifications for critical alerts</span>
        </label>

        <div style={{ marginTop: 20 }}>
          <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
