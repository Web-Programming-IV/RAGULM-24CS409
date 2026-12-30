import { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { validateReadingForm } from '../utils/validators';

export function RecordReadingModal({ patients, initialPatientId = '', onSubmit, onClose }) {
  const [form, setForm] = useState({
    patientId: initialPatientId || patients[0]?._id || '',
    heartRate: 76,
    spo2: 98,
    temperature: 36.8,
    systolicBP: 120,
    diastolicBP: 80
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleField = (key, value) => {
    setForm((p) => ({ ...p, [key]: value }));
    setError('');
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errors = validateReadingForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please enter clinically valid vital sign values.');
      return;
    }
    setFieldErrors({});
    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to record health reading.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cp-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cp-modal-card cp-modal-sm">
        <div className="cp-modal-header">
          <div>
            <h3>Record Clinical Vital Reading</h3>
            <p className="cp-modal-subtitle">
              Manually enter observed vital measurements. Abnormal readings automatically create alerts.
            </p>
          </div>
          <button type="button" className="cp-icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="cp-alert cp-alert-error" style={{ marginBottom: 12 }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="cp-auth-form" noValidate>
          <div className="cp-form-group">
            <label htmlFor="rd-patient">Select Patient</label>
            <select
              id="rd-patient"
              className={`cp-plain-input ${fieldErrors.patientId ? 'cp-input-invalid' : ''}`}
              value={form.patientId}
              onChange={(e) => handleField('patientId', e.target.value)}
            >
              {patients.map((pt) => (
                <option key={pt._id} value={pt._id}>
                  {pt.patientId} — {pt.name}
                </option>
              ))}
            </select>
            {fieldErrors.patientId && <span className="cp-field-error">{fieldErrors.patientId}</span>}
          </div>

          <div className="cp-form-grid-2">
            <div className="cp-form-group">
              <label htmlFor="rd-hr">Heart Rate (BPM)</label>
              <input
                id="rd-hr"
                type="number"
                className={`cp-plain-input ${fieldErrors.heartRate ? 'cp-input-invalid' : ''}`}
                value={form.heartRate}
                onChange={(e) => handleField('heartRate', e.target.value)}
              />
              {fieldErrors.heartRate && <span className="cp-field-error">{fieldErrors.heartRate}</span>}
            </div>
            <div className="cp-form-group">
              <label htmlFor="rd-spo2">SpO₂ (%)</label>
              <input
                id="rd-spo2"
                type="number"
                className={`cp-plain-input ${fieldErrors.spo2 ? 'cp-input-invalid' : ''}`}
                value={form.spo2}
                onChange={(e) => handleField('spo2', e.target.value)}
              />
              {fieldErrors.spo2 && <span className="cp-field-error">{fieldErrors.spo2}</span>}
            </div>
            <div className="cp-form-group">
              <label htmlFor="rd-temp">Temperature (°C)</label>
              <input
                id="rd-temp"
                type="number"
                step="0.1"
                className={`cp-plain-input ${fieldErrors.temperature ? 'cp-input-invalid' : ''}`}
                value={form.temperature}
                onChange={(e) => handleField('temperature', e.target.value)}
              />
              {fieldErrors.temperature && <span className="cp-field-error">{fieldErrors.temperature}</span>}
            </div>
            <div className="cp-form-group">
              <label htmlFor="rd-sys">Systolic BP (mmHg)</label>
              <input
                id="rd-sys"
                type="number"
                className={`cp-plain-input ${fieldErrors.systolicBP ? 'cp-input-invalid' : ''}`}
                value={form.systolicBP}
                onChange={(e) => handleField('systolicBP', e.target.value)}
              />
              {fieldErrors.systolicBP && <span className="cp-field-error">{fieldErrors.systolicBP}</span>}
            </div>
          </div>

          <div className="cp-form-group">
            <label htmlFor="rd-dia">Diastolic BP (mmHg)</label>
            <input
              id="rd-dia"
              type="number"
              className={`cp-plain-input ${fieldErrors.diastolicBP ? 'cp-input-invalid' : ''}`}
              value={form.diastolicBP}
              onChange={(e) => handleField('diastolicBP', e.target.value)}
            />
            {fieldErrors.diastolicBP && <span className="cp-field-error">{fieldErrors.diastolicBP}</span>}
          </div>

          <div className="cp-modal-actions">
            <button type="button" className="cp-btn cp-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Reading'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function MedicalHistoryModal({ patient, onSubmit, onClose }) {
  const [form, setForm] = useState({
    condition: '',
    diagnosedYear: new Date().getFullYear().toString(),
    notes: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit(patient._id, form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add medical history.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cp-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cp-modal-card cp-modal-sm">
        <div className="cp-modal-header">
          <div>
            <h3>Add Medical History</h3>
            <p className="cp-modal-subtitle">
              {patient.name} ({patient.patientId})
            </p>
          </div>
          <button type="button" className="cp-icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="cp-alert cp-alert-error" style={{ marginBottom: 12 }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="cp-auth-form">
          <div className="cp-form-group">
            <label htmlFor="mh-cond">Condition / Diagnosis</label>
            <input
              id="mh-cond"
              type="text"
              className="cp-plain-input"
              value={form.condition}
              onChange={(e) => setForm((p) => ({ ...p, condition: e.target.value }))}
              placeholder="e.g., Hypertension"
              required
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="mh-year">Diagnosed Year</label>
            <input
              id="mh-year"
              type="text"
              className="cp-plain-input"
              value={form.diagnosedYear}
              onChange={(e) => setForm((p) => ({ ...p, diagnosedYear: e.target.value }))}
              placeholder="2026"
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="mh-notes">Clinical Notes</label>
            <textarea
              id="mh-notes"
              rows="3"
              className="cp-plain-input"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Medications, observations, follow-up notes..."
            />
          </div>
          <div className="cp-modal-actions">
            <button type="button" className="cp-btn cp-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Add Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CreateReportModal({ patients, onSubmit, onClose }) {
  const [form, setForm] = useState({
    patientId: patients[0]?._id || '',
    title: '',
    summary: '',
    recommendations: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit(form);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to generate report.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="cp-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cp-modal-card cp-modal-sm">
        <div className="cp-modal-header">
          <div>
            <h3>Generate Clinical Report</h3>
            <p className="cp-modal-subtitle">
              Captures the patient&apos;s current vital snapshot and clinical recommendations.
            </p>
          </div>
          <button type="button" className="cp-icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="cp-alert cp-alert-error" style={{ marginBottom: 12 }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="cp-auth-form">
          <div className="cp-form-group">
            <label htmlFor="rp-patient">Patient</label>
            <select
              id="rp-patient"
              className="cp-plain-input"
              value={form.patientId}
              onChange={(e) => setForm((p) => ({ ...p, patientId: e.target.value }))}
              required
            >
              {patients.map((pt) => (
                <option key={pt._id} value={pt._id}>
                  {pt.patientId} — {pt.name}
                </option>
              ))}
            </select>
          </div>
          <div className="cp-form-group">
            <label htmlFor="rp-title">Report Title</label>
            <input
              id="rp-title"
              type="text"
              className="cp-plain-input"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g., Daily Cardiac & Oxygenation Assessment"
              required
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="rp-summary">Clinical Summary</label>
            <textarea
              id="rp-summary"
              rows="3"
              className="cp-plain-input"
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              placeholder="Describe observed vital signs and patient condition..."
              required
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="rp-rec">Recommendations</label>
            <textarea
              id="rp-rec"
              rows="2"
              className="cp-plain-input"
              value={form.recommendations}
              onChange={(e) => setForm((p) => ({ ...p, recommendations: e.target.value }))}
              placeholder="Follow-up monitoring or care instructions..."
            />
          </div>
          <div className="cp-modal-actions">
            <button type="button" className="cp-btn cp-btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
              {saving ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
