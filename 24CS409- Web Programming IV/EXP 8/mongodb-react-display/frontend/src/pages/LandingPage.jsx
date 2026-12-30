import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  CheckCircle2,
  Droplets,
  HeartPulse,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  Thermometer,
  User
} from 'lucide-react';
import carePulseLogo from '../assets/carepulse-logo.png';
import { getRoleHomePath, useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function LandingPage() {
  const { user } = useAuth();
  const [healthState, setHealthState] = useState({
    loading: true,
    apiStatus: 'Checking...',
    dbStatus: 'Checking...',
    error: ''
  });

  const checkBackendHealth = useCallback(async () => {
    setHealthState((prev) => ({ ...prev, loading: true, error: '' }));
    try {
      const { data } = await api.get('/health');
      setHealthState({
        loading: false,
        apiStatus: data.status || 'OK',
        dbStatus: data.database || 'Connected',
        error: ''
      });
    } catch {
      setHealthState({
        loading: false,
        apiStatus: 'Offline',
        dbStatus: 'Unavailable',
        error: 'Backend server is offline on http://localhost:5000.'
      });
    }
  }, []);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  return (
    <div className="cp-landing-page">
      <header className="cp-landing-nav">
        <div className="cp-landing-container cp-landing-nav-inner">
          <img src={carePulseLogo} alt="CarePulse Logo" className="cp-landing-logo" />
          <div className="cp-landing-nav-actions">
            {user ? (
              <Link to={getRoleHomePath(user.role)} className="cp-btn cp-btn-primary">
                <span>Open {user.role.toUpperCase()} Dashboard</span>
                <ArrowRight size={16} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="cp-btn cp-btn-outline">
                  Login
                </Link>
                <Link to="/register" className="cp-btn cp-btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="cp-landing-hero">
        <div className="cp-landing-container cp-landing-hero-grid">
          <div className="cp-landing-hero-copy">
            <div className="cp-landing-badge">
              <Activity size={16} />
              <span>Clinical Patient Monitoring Portal</span>
            </div>
            <h1>Centralized Vital Signs &amp; Patient Health Monitoring</h1>
            <p>
              CarePulse helps hospital administrators, physicians, and patients monitor vital
              parameters—Heart Rate, SpO₂, Body Temperature, and Blood Pressure—track medical
              history, and act quickly on abnormal clinical threshold alerts.
            </p>

            <div className="cp-landing-cta-row">
              {user ? (
                <Link to={getRoleHomePath(user.role)} className="cp-btn cp-btn-primary">
                  <span>Go to My Dashboard</span>
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="cp-btn cp-btn-primary">
                    <span>Sign In to CarePulse</span>
                    <ArrowRight size={17} />
                  </Link>
                  <Link to="/register" className="cp-btn cp-btn-outline">
                    <span>Create New Account</span>
                  </Link>
                </>
              )}
            </div>

            <p className="cp-landing-disclaimer">
              Clinical decision support tool for sample and manually recorded observations; not a
              replacement for emergency medical services or certified bedside hardware.
            </p>

            {/* Live MERN Stack Connectivity Status */}
            <div className="cp-system-status-bar">
              <div className="cp-system-status-info">
                <CheckCircle2
                  size={16}
                  className={healthState.error ? 'cp-text-amber' : 'cp-text-teal'}
                />
                <span>
                  API: <strong>{healthState.apiStatus}</strong> &bull; Database:{' '}
                  <strong>{healthState.dbStatus}</strong>
                </span>
              </div>
              <button
                type="button"
                className="cp-btn cp-btn-sm cp-btn-outline"
                onClick={checkBackendHealth}
                disabled={healthState.loading}
              >
                <RefreshCw size={13} className={healthState.loading ? 'cp-spin' : ''} />
                <span>Test API</span>
              </button>
            </div>
          </div>

          <div className="cp-landing-preview-card">
            <h3>Tracked Vital Parameters</h3>
            <div className="cp-landing-vitals-grid">
              <div className="cp-landing-vital-box">
                <HeartPulse size={22} className="cp-text-blue" />
                <strong>Heart Rate</strong>
                <span>60 – 100 BPM target</span>
              </div>
              <div className="cp-landing-vital-box">
                <Droplets size={22} className="cp-text-teal" />
                <strong>Blood Oxygen (SpO₂)</strong>
                <span>95 – 100% saturation</span>
              </div>
              <div className="cp-landing-vital-box">
                <Thermometer size={22} className="cp-text-amber" />
                <strong>Body Temperature</strong>
                <span>36.1 – 37.5 °C normal</span>
              </div>
              <div className="cp-landing-vital-box">
                <Bell size={22} className="cp-text-indigo" />
                <strong>Threshold Alerts</strong>
                <span>Instant anomaly detection</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="cp-landing-roles">
        <div className="cp-landing-container">
          <div className="cp-landing-section-head">
            <h2>Role-Based Clinical Access</h2>
            <p>Tailored dashboards and strict JWT permissions for every care team member.</p>
          </div>

          <div className="cp-cards-grid-3">
            <article className="cp-card">
              <div className="cp-stat-icon cp-bg-blue" style={{ marginBottom: 14 }}>
                <ShieldCheck size={22} />
              </div>
              <h3>Administrator</h3>
              <p className="cp-muted-text" style={{ marginTop: 6 }}>
                Manage doctors and patients, assign care teams, monitor hospital-wide trends,
                configure clinical alert thresholds, and oversee reports.
              </p>
            </article>

            <article className="cp-card">
              <div className="cp-stat-icon cp-bg-teal" style={{ marginBottom: 14 }}>
                <Stethoscope size={22} />
              </div>
              <h3>Doctor</h3>
              <p className="cp-muted-text" style={{ marginTop: 6 }}>
                Monitor assigned patients, record new vital readings, update medical history,
                acknowledge abnormal alerts, and generate clinical reports.
              </p>
            </article>

            <article className="cp-card">
              <div className="cp-stat-icon cp-bg-indigo" style={{ marginBottom: 14 }}>
                <User size={22} />
              </div>
              <h3>Patient</h3>
              <p className="cp-muted-text" style={{ marginTop: 6 }}>
                Securely view personal vital signs, reading history trends, documented medical
                history, health notifications, and physician reports.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
