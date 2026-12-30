import { useCallback, useEffect, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Database, Search } from 'lucide-react';
import { fetchPaginatedPatients, fetchWardAnalytics } from '../services/analyticsService';

export default function AdvancedAnalyticsPanel() {
  const [wardAnalytics, setWardAnalytics] = useState([]);
  const [alertBreakdown, setAlertBreakdown] = useState([]);
  const [patients, setPatients] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 4, total: 0, totalPages: 1 });

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('latestVitals.heartRate');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [wardRes, patRes] = await Promise.all([
        fetchWardAnalytics(),
        fetchPaginatedPatients({ search, status, sortBy, sortOrder, page, limit: 4 })
      ]);
      setWardAnalytics(wardRes.wardAnalytics || []);
      setAlertBreakdown(wardRes.alertBreakdown || []);
      setPatients(patRes.patients || []);
      setPagination(patRes.pagination || { page: 1, limit: 4, total: 0, totalPages: 1 });
    } finally {
      setLoading(false);
    }
  }, [search, status, sortBy, sortOrder, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="cp-dashboard-stack" style={{ padding: 20, maxWidth: 1200, margin: '0 auto' }}>
      <div className="cp-card">
        <div className="cp-card-header">
          <div>
            <h3>
              <Database size={18} style={{ marginRight: 8, verticalAlign: 'text-bottom' }} />
              MongoDB Ward Aggregation Pipeline ($group / $avg / $min / $max)
            </h3>
            <p className="cp-card-sub">Real-time clinical metrics aggregated inside MongoDB by hospital ward.</p>
          </div>
          <span className="cp-chip">{wardAnalytics.length} Wards</span>
        </div>

        <div className="cp-cards-grid-3">
          {wardAnalytics.map((w) => (
            <div key={w.ward} className="cp-sub-card">
              <div className="cp-sub-card-top">
                <strong>{w.ward}</strong>
                <span className="cp-chip">{w.patientCount} Patients</span>
              </div>
              <p className="cp-muted-text">Avg HR: <strong>{w.avgHeartRate} BPM</strong> (Max: {w.maxHeartRate})</p>
              <p className="cp-muted-text">Avg SpO₂: <strong>{w.avgSpo2}%</strong> (Min: {w.minSpo2}%)</p>
              <p className="cp-muted-text">Avg Temp: <strong>{w.avgTemperature} °C</strong></p>
              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                <span className="cp-status-pill cp-status-critical">{w.criticalCount} Critical</span>
                <span className="cp-status-pill cp-status-warning">{w.warningCount} Warning</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="cp-card">
        <div className="cp-card-header cp-table-controls">
          <div>
            <h3>Server-Side Search, Filter, Sort &amp; $facet Pagination</h3>
            <p className="cp-card-sub">
              Showing page {pagination.page} of {Math.max(1, pagination.totalPages)} ({pagination.total} matching patients)
            </p>
          </div>
          <div className="cp-filter-group">
            <div className="cp-search-box">
              <Search size={16} />
              <input
                type="text"
                placeholder="Regex search name, ID, ward..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select
              className="cp-select-sm"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Status</option>
              <option value="Normal">Normal</option>
              <option value="Warning">Warning</option>
              <option value="Critical">Critical</option>
            </select>
            <select
              className="cp-select-sm"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="latestVitals.heartRate">Sort: Heart Rate</option>
              <option value="latestVitals.spo2">Sort: SpO₂</option>
              <option value="age">Sort: Age</option>
              <option value="name">Sort: Name</option>
            </select>
            <button
              type="button"
              className="cp-btn cp-btn-sm cp-btn-outline"
              onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
            >
              <ArrowUpDown size={14} />
              <span>{sortOrder.toUpperCase()}</span>
            </button>
          </div>
        </div>

        <div className="cp-table-responsive">
          <table className="cp-table">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Name</th>
                <th>Ward</th>
                <th>Assigned Doctor ($lookup)</th>
                <th>Heart Rate</th>
                <th>SpO₂</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="7" className="cp-empty-cell">Running MongoDB aggregation...</td></tr>
              ) : patients.length === 0 ? (
                <tr><td colSpan="7" className="cp-empty-cell">No records found.</td></tr>
              ) : (
                patients.map((p) => (
                  <tr key={p._id}>
                    <td className="cp-mono">{p.patientId}</td>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.ward}</td>
                    <td>{p.assignedDoctorInfo?.name || 'Unassigned'}</td>
                    <td>{p.latestVitals?.heartRate} BPM</td>
                    <td>{p.latestVitals?.spo2}%</td>
                    <td>
                      <span className={`cp-status-pill cp-status-${p.monitoringStatus.toLowerCase()}`}>
                        {p.monitoringStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="cp-action-row" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="cp-btn cp-btn-sm cp-btn-outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft size={15} /> Previous
          </button>
          <button
            type="button"
            className="cp-btn cp-btn-sm cp-btn-outline"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="cp-card">
        <div className="cp-card-header">
          <h3>Alert Severity Breakdown ($group)</h3>
        </div>
        <div className="cp-cards-grid-3">
          {alertBreakdown.map((item, idx) => (
            <div key={idx} className="cp-sub-card">
              <div className="cp-sub-card-top">
                <span className={`cp-status-pill cp-status-${item.severity.toLowerCase()}`}>
                  {item.type}
                </span>
                <strong>{item.count}</strong>
              </div>
              <p className="cp-muted-text">
                Severity: {item.severity} &bull; {item.acknowledged ? 'Acknowledged' : 'Active'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
