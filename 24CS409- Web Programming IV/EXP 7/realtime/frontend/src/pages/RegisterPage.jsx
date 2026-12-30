import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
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
import { validateRegisterForm } from '../utils/validators';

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
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const trimmedPayload = {
      ...formData,
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      specialization: formData.specialization.trim(),
      department: formData.department.trim()
    };

    const errors = validateRegisterForm(trimmedPayload);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Please fix the validation errors highlighted below.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const createdUser = await register({
        name: trimmedPayload.name,
        email: trimmedPayload.email,
        phone: trimmedPayload.phone,
        role: trimmedPayload.role,
        password: trimmedPayload.password,
        specialization: trimmedPayload.specialization,
        department: trimmedPayload.department,
        age: trimmedPayload.age,
        gender: trimmedPayload.gender,
        bloodGroup: trimmedPayload.bloodGroup
      });
      setSuccessMsg(`Account created for ${createdUser.name}! Redirecting to dashboard...`);
      setTimeout(() => {
        navigate(getRoleHomePath(createdUser.role), { replace: true });
      }, 450);
    } catch (err) {
      const status = err.response?.status;
      const serverMsg =
        err.response?.data?.message ||
        'Registration failed. Please check your details and try again.';
      setError(serverMsg);
      if (status === 409) {
        setFieldErrors((prev) => ({
          ...prev,
          email: 'This email is already registered. Please use another email or sign in.'
        }));
      }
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
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, role: item.id }));
                    setFieldErrors({});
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
            <div className="cp-form-grid-2">
              <div className="cp-form-group">
                <label htmlFor="reg-name">Full Name</label>
                <div className="cp-input-wrapper">
                  <User size={17} className="cp-input-icon" />
                  <input
                    id="reg-name"
                    name="name"
                    type="text"
                    className={fieldErrors.name ? 'cp-input-invalid' : ''}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                  />
                </div>
                {fieldErrors.name && <span className="cp-field-error">{fieldErrors.name}</span>}
              </div>

              <div className="cp-form-group">
                <label htmlFor="reg-phone">Phone Number</label>
                <div className="cp-input-wrapper">
                  <Phone size={17} className="cp-input-icon" />
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    className={fieldErrors.phone ? 'cp-input-invalid' : ''}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 555 234 5678"
                  />
                </div>
                {fieldErrors.phone && <span className="cp-field-error">{fieldErrors.phone}</span>}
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
                  className={fieldErrors.email ? 'cp-input-invalid' : ''}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@carepulse.com"
                />
              </div>
              {fieldErrors.email && <span className="cp-field-error">{fieldErrors.email}</span>}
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
                    className={`cp-plain-input ${fieldErrors.age ? 'cp-input-invalid' : ''}`}
                    value={formData.age}
                    onChange={handleChange}
                  />
                  {fieldErrors.age && <span className="cp-field-error">{fieldErrors.age}</span>}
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
                    className={fieldErrors.password ? 'cp-input-invalid' : ''}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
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
                {fieldErrors.password && <span className="cp-field-error">{fieldErrors.password}</span>}
              </div>

              <div className="cp-form-group">
                <label htmlFor="reg-confirm">Confirm Password</label>
                <div className="cp-input-wrapper">
                  <Lock size={17} className="cp-input-icon" />
                  <input
                    id="reg-confirm"
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    className={fieldErrors.confirmPassword ? 'cp-input-invalid' : ''}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <span className="cp-field-error">{fieldErrors.confirmPassword}</span>
                )}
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
