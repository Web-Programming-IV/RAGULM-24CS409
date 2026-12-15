import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  User
} from 'lucide-react';
import carePulseLogo from '../assets/carepulse-logo.png';
import { getRoleHomePath, useAuth } from '../context/AuthContext';

const ROLE_OPTIONS = [
  { id: 'patient', label: 'Patient', icon: User },
  { id: 'doctor', label: 'Doctor', icon: Stethoscope },
  { id: 'admin', label: 'Admin', icon: ShieldCheck }
];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'patient',
    password: '',
    confirmPassword: '',
    specialization: 'General Medicine',
    department: 'Internal Medicine',
    age: '30',
    gender: 'Other',
    bloodGroup: 'O+'
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        password: formData.password,
        specialization: formData.specialization,
        department: formData.department,
        age: formData.age,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup
      });
      navigate(getRoleHomePath(createdUser.role), { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Registration failed. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cp-auth-page">
      <div className="cp-auth-shell cp-auth-shell-register">
        <aside className="cp-auth-hero">
          <div className="cp-auth-hero-top">
            <div className="cp-hero-badge">
              <ShieldCheck size={16} />
              <span>HIPAA-Ready Role Portal</span>
            </div>
            <h1>Create Your CarePulse Account</h1>
            <p>
              Register as a Patient, Doctor, or Administrator to access personalized clinical
              dashboards, vital trend charts, and automated anomaly alerts.
            </p>
          </div>
          <div className="cp-hero-checklist">
            <div className="cp-hero-check-item">Real-time Heart Rate, SpO₂, Temp &amp; BP tracking</div>
            <div className="cp-hero-check-item">Instant alerts for critical vital deviations</div>
            <div className="cp-hero-check-item">Role-protected medical records &amp; reports</div>
          </div>
          <p className="cp-hero-footnote">
            Already registered? Return to login to access your CarePulse portal.
          </p>
        </aside>

        <main className="cp-auth-card">
          <div className="cp-auth-brand">
            <img src={carePulseLogo} alt="CarePulse Logo" className="cp-auth-logo" />
          </div>

          <div className="cp-auth-header">
            <h2>Register an account</h2>
            <p>Choose your role and complete your profile information.</p>
          </div>

          <div className="cp-role-selector" role="tablist" aria-label="Select registration role">
            {ROLE_OPTIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = formData.role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`cp-role-btn ${isSelected ? 'active' : ''}`}
                  onClick={() => setFormData((prev) => ({ ...prev, role: item.id }))}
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

          <form onSubmit={handleSubmit} className="cp-auth-form">
            <div className="cp-form-grid-2">
              <div className="cp-form-group">
                <label htmlFor="reg-name">Full Name</label>
                <div className="cp-input-wrapper">
                  <User size={17} className="cp-input-icon" />
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    required
                  />
                </div>
              </div>

              <div className="cp-form-group">
                <label htmlFor="reg-phone">Phone Number</label>
                <div className="cp-input-wrapper">
                  <Phone size={17} className="cp-input-icon" />
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 555 234 5678"
                  />
                </div>
              </div>
            </div>

            <div className="cp-form-group">
              <label htmlFor="reg-email">Email Address</label>
              <div className="cp-input-wrapper">
                <Mail size={17} className="cp-input-icon" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@carepulse.com"
                  required
                />
              </div>
            </div>

            {formData.role === 'doctor' && (
              <div className="cp-form-grid-2">
                <div className="cp-form-group">
                  <label htmlFor="reg-spec">Specialization</label>
                  <input
                    id="reg-spec"
                    name="specialization"
                    type="text"
                    className="cp-plain-input"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder="Cardiology"
                  />
                </div>
                <div className="cp-form-group">
                  <label htmlFor="reg-dept">Department</label>
                  <input
                    id="reg-dept"
                    name="department"
                    type="text"
                    className="cp-plain-input"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="Cardiac ICU"
                  />
                </div>
              </div>
            )}

            {formData.role === 'patient' && (
              <div className="cp-form-grid-3">
                <div className="cp-form-group">
                  <label htmlFor="reg-age">Age</label>
                  <input
                    id="reg-age"
                    name="age"
                    type="number"
                    min="1"
                    max="120"
                    className="cp-plain-input"
                    value={formData.age}
                    onChange={handleChange}
                  />
                </div>
                <div className="cp-form-group">
                  <label htmlFor="reg-gender">Gender</label>
                  <select
                    id="reg-gender"
                    name="gender"
                    className="cp-plain-input"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="cp-form-group">
                  <label htmlFor="reg-blood">Blood Group</label>
                  <select
                    id="reg-blood"
                    name="bloodGroup"
                    className="cp-plain-input"
                    value={formData.bloodGroup}
                    onChange={handleChange}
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
            )}

            <div className="cp-form-grid-2">
              <div className="cp-form-group">
                <label htmlFor="reg-password">Password</label>
                <div className="cp-input-wrapper">
                  <Lock size={17} className="cp-input-icon" />
                  <input
                    id="reg-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    required
                  />
                  <button
                    type="button"
                    className="cp-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="cp-form-group">
                <label htmlFor="reg-confirm">Confirm Password</label>
                <div className="cp-input-wrapper">
                  <Lock size={17} className="cp-input-icon" />
                  <input
                    id="reg-confirm"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    required
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="cp-btn cp-btn-primary cp-btn-full" disabled={submitting}>
              {submitting ? 'Creating Account...' : 'Create CarePulse Account'}
            </button>
          </form>

          <p className="cp-auth-footer">
            Already have an account?{' '}
            <Link to="/login" className="cp-text-link">
              Sign in here
            </Link>
          </p>
        </main>
      </div>
    </div>
  );
}
