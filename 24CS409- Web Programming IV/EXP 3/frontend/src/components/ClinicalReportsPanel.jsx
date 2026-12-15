import { useEffect, useState } from 'react';
import { Eye, FileBarChart2, Plus, Printer } from 'lucide-react';
import { CreateReportModal } from './ClinicalActionModals';
import ReportViewModal from './ReportViewModal';
import { fetchFilteredReports } from '../services/careService';

export default function ClinicalReportsPanel({
  initialReports = [],
  patients = [],
  canCreate = false,
  onCreateReport
}) {
  const [reports, setReports] = useState(initialReports);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [filtering, setFiltering] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    setReports(initialReports);
  }, [initialReports]);

  const applyDateFilter = async (e) => {
    e.preventDefault();
    setFiltering(true);
    try {
      const data = await fetchFilteredReports({ startDate, endDate });
      setReports(data.reports || []);
    } finally {
      setFiltering(false);
    }
  };

  const clearFilter = async () => {
    setStartDate('');
    setEndDate('');
    setReports(initialReports);
  };

  return (
    <div className="cp-card">
      <div className="cp-card-header">
        <div>
          <h3>
            <FileBarChart2 size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
            Clinical Monitoring Reports ({reports.length})
          </h3>
          <p className="cp-card-sub">
            Filter reports by date, inspect vital snapshots, and print or save as PDF.
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            className="cp-btn cp-btn-primary"
            onClick={() => setShowCreate(true)}
            disabled={patients.length === 0}
          >
            <Plus size={16} />
            <span>Generate Report</span>
          </button>
        )}
      </div>

      {/* Date-Based Filtering */}
      <form onSubmit={applyDateFilter} className="cp-report-filter-bar">
        <div className="cp-form-group">
          <label htmlFor="rpt-start">From Date</label>
          <input
            id="rpt-start"
            type="date"
            className="cp-plain-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="cp-form-group">
          <label htmlFor="rpt-end">To Date</label>
          <input
            id="rpt-end"
            type="date"
            className="cp-plain-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="cp-action-row" style={{ alignSelf: 'flex-end' }}>
          <button type="submit" className="cp-btn cp-btn-outline" disabled={filtering}>
            {filtering ? 'Filtering...' : 'Filter'}
          </button>
          {(startDate || endDate) && (
            <button type="button" className="cp-btn cp-btn-secondary" onClick={clearFilter}>
              Reset
            </button>
          )}
        </div>
      </form>

      <div className="cp-cards-grid-2">
        {reports.length === 0 ? (
          <p className="cp-muted-text">No reports match the selected criteria.</p>
        ) : (
          reports.map((rpt) => (
            <div key={rpt._id} className="cp-sub-card">
              <div className="cp-sub-card-top">
                <span className="cp-mono">{rpt.reportId}</span>
                <span className="cp-chip">{rpt.patient?.patientId || 'PT'}</span>
              </div>
              <h4>{rpt.title}</h4>
              <p className="cp-muted-text" style={{ marginBottom: 8 }}>
                Patient: <strong>{rpt.patient?.name || 'Patient'}</strong> &bull; Physician:{' '}
                <strong>{rpt.doctor?.name || 'Staff'}</strong>
              </p>
              <p style={{ marginBottom: 10 }}>{rpt.summary}</p>
              {rpt.vitalsSnapshot && (
                <p className="cp-muted-text" style={{ marginBottom: 10 }}>
                  <strong>Vitals Snapshot:</strong> {rpt.vitalsSnapshot.heartRate} BPM &bull;{' '}
                  {rpt.vitalsSnapshot.spo2}% SpO₂ &bull; {rpt.vitalsSnapshot.temperature} °C &bull;{' '}
                  {rpt.vitalsSnapshot.bloodPressure}
                </p>
              )}
              <div className="cp-action-row">
                <button
                  type="button"
                  className="cp-btn cp-btn-sm cp-btn-outline"
                  onClick={() => setSelectedReport(rpt)}
                >
                  <Eye size={14} />
                  <span>View / Print</span>
                </button>
                <button
                  type="button"
                  className="cp-btn cp-btn-sm cp-btn-secondary"
                  onClick={() => {
                    setSelectedReport(rpt);
                    setTimeout(() => window.print(), 150);
                  }}
                >
                  <Printer size={14} />
                  <span>Print</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showCreate && onCreateReport && (
        <CreateReportModal
          patients={patients}
          onSubmit={onCreateReport}
          onClose={() => setShowCreate(false)}
        />
      )}

      {selectedReport && (
        <ReportViewModal report={selectedReport} onClose={() => setSelectedReport(null)} />
      )}
    </div>
  );
}
