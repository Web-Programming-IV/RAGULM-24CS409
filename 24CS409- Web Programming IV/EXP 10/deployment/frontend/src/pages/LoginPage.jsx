import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  User,
  X
} from 'lucide-react';
import carePulseLogo from '../assets/carepulse-logo.png';
import { getRoleHomePath, useAuth } from '../context/AuthContext';
import { forgotPasswordRequest } from '../services/authService';
import { validateEmail, validateLoginForm } from '../utils/validators';

const ROLE_OPTIONS = [
  { id: 'admin', label: 'Admin', icon: ShieldCheck },
  { id: 'doctor', label: 'Doctor', icon: Stethoscope },
  { id: 'patient', label: 'Patient', icon: User }
];

const DEMO_CREDENTIALS = {
  admin: 'admin@carepulse.com',
  doctor: 'doctor@carepulse.com',
  patient: 'patient@carepulse.com'
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const rememberedEmail = localStorage.getItem('carepulse_remember_email') || '';

  const [role, setRole] = useState('admin');
  const [email, setEmail] = useState(rememberedEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedEmail));
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetEmail, setResetEmail] = useState(rememberedEmail);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');

  const handleEmailChange = (val) => {
    setEmail(val);
    setError('');
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: '' }));
    }
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    setError('');
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedEmail = email.trim();
    const errors = validateLoginForm({ email: trimmedEmail, password });
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please fix the highlighted fields before signing in.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const loggedInUser = await login({
        email: trimmedEmail,
        password,
        role,
        rememberMe
      });
      setSuccessMsg(`Welcome back, ${loggedInUser.name}! Redirecting...`);
      setTimeout(() => {
        navigate(getRoleHomePath(loggedInUser.role), { replace: true });
      }, 350);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to sign in. Please verify your credentials and ensure the backend server is running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFillDemo = (selectedRole) => {
    setRole(selectedRole);
    setEmail(DEMO_CREDENTIALS[selectedRole]);
    setPassword('Password123!');
    setFieldErrors({});
    setError('');
    setSuccessMsg('');
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetMessage('');

    const trimmed = resetEmail.trim();
    const emailErr = validateEmail(trimmed);
    if (emailErr) {
      setResetError(emailErr);
      return;
    }

    setResetLoading(true);
    try {
      const res = await forgotPasswordRequest(trimmed);
      setResetMessage(res.message);
    } catch (err) {
      setResetError(err.response?.data?.message || 'Unable to process password reset request.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="cp-auth-page">
      <div className="cp-auth-shell">
        <aside className="cp-auth-hero">
          <div className="cp-auth-hero-top">
            <div className="cp-hero-badge">
              <Activity size={16} />
              <span>24/7 Clinical Telemetry</span>
            </div>
            <h1>Intelligent Real-Time Patient Monitoring</h1>
            <p>
              Track vital signs, detect abnormal clinical trends early, and coordinate care across
              administrators, physicians, and patients in one unified portal.
            </p>
          </div>

          <div className="cp-hero-vitals-preview">
            <div className="cp-hero-metric">
              <span className="cp-hero-metric-label">Heart Rate</span>
              <strong>74 BPM</strong>
              <span className="cp-status-pill cp-status-normal">Normal Sinus</span>
            </div>
            <div className="cp-hero-metric">
              <span className="cp-hero-metric-label">Oxygen (SpO₂)</span>
              <strong>98%</strong>
              <span className="cp-status-pill cp-status-normal">Optimal</span>
            </div>
            <div className="cp-hero-metric">
              <span className="cp-hero-metric-label">Body Temp</span>
              <strong>36.7 °C</strong>
              <span className="cp-status-pill cp-status-normal">Stable</span>
            </div>
            <div className="cp-hero-metric">
              <span className="cp-hero-metric-label">Blood Pressure</span>
              <strong>118/78</strong>
              <span className="cp-status-pill cp-status-normal">mmHg</span>
            </div>
          </div>

          <p className="cp-hero-footnote">
            Secured with JWT authentication, role-based access control, and encrypted credentials.
          </p>
        </aside>

        <main className="cp-auth-card">
          <div className="cp-auth-brand">
            <img
              src={carePulseLogo}
              alt="CarePulse – Real-Time Patient Monitoring System"
              className="cp-auth-logo"
            />
          </div>

          <div className="cp-auth-header">
            <h2>Sign in to your account</h2>
            <p>Select your role and enter your credentials to continue.</p>
          </div>

          <div className="cp-role-selector" role="tablist" aria-label="Select user role">
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`cp-role-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => {
                    setRole(item.id);
                    setError('');
                  }}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="cp-alert cp-alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="cp-alert cp-alert-success" role="status">
              <CheckCircle2 size={18} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="cp-auth-form" noValidate>
            <div className="cp-form-group">
              <label htmlFor="login-email">Email Address</label>
              <div className="cp-input-wrapper">
                <Mail size={18} className="cp-input-icon" />
                <input
                  id="login-email"
                  type="email"
                  className={fieldErrors.email ? 'cp-input-invalid' : ''}
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  placeholder="name@carepulse.com"
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && <span className="cp-field-error">{fieldErrors.email}</span>}
            </div>

            <div className="cp-form-group">
              <label htmlFor="login-password">Password</label>
              <div className="cp-input-wrapper">
                <Lock size={18} className="cp-input-icon" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={fieldErrors.password ? 'cp-input-invalid' : ''}
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="cp-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && <span className="cp-field-error">{fieldErrors.password}</span>}
            </div>

            <div className="cp-auth-options">
              <label className="cp-checkbox-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                className="cp-text-link"
                onClick={() => {
                  setResetEmail(email);
                  setResetMessage('');
                  setResetError('');
                  setShowForgotModal(true);
                }}
              >
                Forgot password?
              </button>
            </div>

            <button type="submit" className="cp-btn cp-btn-primary cp-btn-full" disabled={submitting}>
              {submitting ? 'Signing in...' : `Sign in as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
            </button>
          </form>

          <div className="cp-demo-box">
            <span className="cp-demo-title">Quick Demo Credentials (Seeded DB):</span>
            <div className="cp-demo-actions">
              <button type="button" className="cp-demo-chip" onClick={() => handleFillDemo('admin')}>
                Fill Admin
              </button>
              <button type="button" className="cp-demo-chip" onClick={() => handleFillDemo('doctor')}>
                Fill Doctor
              </button>
              <button type="button" className="cp-demo-chip" onClick={() => handleFillDemo('patient')}>
                Fill Patient
              </button>
            </div>
          </div>

          <p className="cp-auth-footer">
            New to CarePulse?{' '}
            <Link to="/register" className="cp-text-link">
              Create an account
            </Link>
          </p>
        </main>
      </div>

      {showForgotModal && (
        <div className="cp-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="forgot-title">
          <div className="cp-modal-card cp-modal-sm">
            <div className="cp-modal-header">
              <h3 id="forgot-title">Reset Your Password</h3>
              <button
                type="button"
                className="cp-icon-btn"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>
            <p className="cp-modal-subtitle">
              Enter your registered CarePulse email address and we will send recovery instructions.
            </p>

            {resetError && (
              <div className="cp-alert cp-alert-error">
                <AlertCircle size={16} />
                <span>{resetError}</span>
              </div>
            )}
            {resetMessage && (
              <div className="cp-alert cp-alert-success">
                <CheckCircle2 size={16} />
                <span>{resetMessage}</span>
              </div>
            )}

            <form onSubmit={handleForgotSubmit} className="cp-auth-form" noValidate>
              <div className="cp-form-group">
                <label htmlFor="reset-email">Email Address</label>
                <div className="cp-input-wrapper">
                  <Mail size={18} className="cp-input-icon" />
                  <input
                    id="reset-email"
                    type="email"
                    value={resetEmail}
                    onChange={(e) => {
                      setResetEmail(e.target.value);
                      setResetError('');
                    }}
                    placeholder="name@carepulse.com"
                  />
                </div>
              </div>
              <div className="cp-modal-actions">
                <button
                  type="button"
                  className="cp-btn cp-btn-secondary"
                  onClick={() => setShowForgotModal(false)}
                >
                  Close
                </button>
                <button type="submit" className="cp-btn cp-btn-primary" disabled={resetLoading}>
                  {resetLoading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
