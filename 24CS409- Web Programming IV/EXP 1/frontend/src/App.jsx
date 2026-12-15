import { useCallback, useEffect, useState } from 'react';
import { Activity, CheckCircle2, Database, RefreshCw, Server } from 'lucide-react';
import carePulseLogo from './assets/carepulse-logo.png';
import api from './services/api';

export default function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/health');
      setHealth(data);
    } catch {
      setError('Unable to reach CarePulse Express backend at http://localhost:5000/api/health');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
  }, [fetchHealth]);

  return (
    <div className="exp1-page">
      <div className="exp1-card">
        <img src={carePulseLogo} alt="CarePulse Logo" className="exp1-logo" />
        <h1>CarePulse – Real-Time Patient Monitoring System</h1>
        <p className="exp1-subtitle">
          Experiment 1: MERN Stack Architecture &amp; Frontend–Backend API Communication
        </p>

        <div className="exp1-grid">
          <div className="exp1-box">
            <Activity size={20} />
            <strong>React.js Frontend</strong>
            <span>Runs on http://localhost:5173</span>
          </div>
          <div className="exp1-box">
            <Server size={20} />
            <strong>Node.js + Express.js</strong>
            <span>REST API on http://localhost:5000</span>
          </div>
          <div className="exp1-box">
            <Database size={20} />
            <strong>MongoDB + Mongoose</strong>
            <span>Database: {health?.database || 'Checking...'}</span>
          </div>
        </div>

        <div className="exp1-status-box">
          {loading ? (
            <p>Connecting to Express backend...</p>
          ) : error ? (
            <p className="exp1-error">{error}</p>
          ) : (
            <div className="exp1-success">
              <CheckCircle2 size={18} />
              <div>
                <strong>API Response ({health.status})</strong>
                <pre>{JSON.stringify(health, null, 2)}</pre>
              </div>
            </div>
          )}
        </div>

        <button type="button" className="exp1-btn" onClick={fetchHealth} disabled={loading}>
          <RefreshCw size={16} />
          <span>{loading ? 'Testing...' : 'Test /api/health Connection'}</span>
        </button>
      </div>
    </div>
  );
}
