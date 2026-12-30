import { Printer, X } from 'lucide-react';
import carePulseLogo from '../assets/carepulse-logo.png';

export default function ReportViewModal({ report, onClose }) {
  if (!report) return null;

  return (
    <div className="cp-modal-backdrop cp-print-root" role="dialog" aria-modal="true">
      <div className="cp-modal-card cp-modal-lg cp-printable-report">
        <div className="cp-modal-header cp-no-print">
          <h3>Clinical Report Preview</h3>
          <div className="cp-action-row">
            <button
              type="button"
              className="cp-btn cp-btn-primary cp-btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={15} />
              <span>Print / Save PDF</span>
            </button>
            <button type="button" className="cp-icon-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="cp-report-sheet">
          <div className="cp-report-sheet-head">
            <img src={carePulseLogo} alt="CarePulse" className="cp-report-logo" />
            <div style={{ textAlign: 'right' }}>
              <span className="cp-mono">{report.reportId}</span>
              <p className="cp-muted-text">
                Generated: {new Date(report.createdAt || Date.now()).toLocaleString()}
              </p>
            </div>
          </div>

          <h2 className="cp-report-title">{report.title}</h2>

          <div className="cp-detail-meta-grid" style={{ marginBottom: 16 }}>
            <div className="cp-detail-meta-item">
              <span>Patient</span>
              <strong>
                {report.patient?.name || 'Patient'} ({report.patient?.patientId || 'PT'})
              </strong>
            </div>
            <div className="cp-detail-meta-item">
              <span>Attending Physician</span>
              <strong>{report.doctor?.name || 'CarePulse Medical Staff'}</strong>
            </div>
            <div className="cp-detail-meta-item">
              <span>Department / Specialty</span>
              <strong>{report.doctor?.specialization || 'Clinical Telemetry'}</strong>
            </div>
          </div>

          {report.vitalsSnapshot && (
            <div className="cp-detail-vitals-grid" style={{ marginBottom: 16 }}>
              <div className="cp-mini-vital">
                <div>
                  <span>Heart Rate</span>
                  <strong>{report.vitalsSnapshot.heartRate ?? '--'} BPM</strong>
                </div>
              </div>
              <div className="cp-mini-vital">
                <div>
                  <span>SpO₂</span>
                  <strong>{report.vitalsSnapshot.spo2 ?? '--'}%</strong>
                </div>
              </div>
              <div className="cp-mini-vital">
                <div>
                  <span>Temperature</span>
                  <strong>{report.vitalsSnapshot.temperature ?? '--'} °C</strong>
                </div>
              </div>
              <div className="cp-mini-vital">
                <div>
                  <span>Blood Pressure</span>
                  <strong>{report.vitalsSnapshot.bloodPressure || '--'}</strong>
                </div>
              </div>
            </div>
          )}

          <div className="cp-detail-section" style={{ marginBottom: 14 }}>
            <h4>Clinical Summary</h4>
            <p>{report.summary}</p>
          </div>

          <div className="cp-detail-section">
            <h4>Recommendations</h4>
            <p>{report.recommendations || 'Continue routine clinical observation.'}</p>
          </div>

          <p className="cp-muted-text" style={{ marginTop: 20, fontSize: '0.78rem' }}>
            Note: CarePulse clinical summaries reflect recorded observations and require review by
            a qualified healthcare professional.
          </p>
        </div>
      </div>
    </div>
  );
}
