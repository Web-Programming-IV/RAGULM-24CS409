import { useEffect, useState } from 'react';
import { CheckCircle2, Save, ShieldCheck, User } from 'lucide-react';
import { getCurrentUserRequest } from '../services/authService';
import { updateUserProfile } from '../services/careService';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, refreshUserSession } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    specialization: '',
    department: '',
    age: '',
    gender: 'Other',
    bloodGroup: 'O+'
  });

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getCurrentUserRequest();
        setForm({
          name: data.user?.name || '',
          phone: data.user?.phone || '',
          specialization: data.profile?.specialization || '',
          department: data.profile?.department || '',
          age: data.profile?.age ?? '',
          gender: data.profile?.gender || 'Other',
          bloodGroup: data.profile?.bloodGroup || 'O+'
        });
      } catch {
        setError('Could not load full profile details.');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const res = await updateUserProfile(form);
      refreshUserSession(res.user);
      setMessage('Profile updated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="cp-center-state">
        <div className="cp-spinner" />
        <p>Loading user profile...</p>
      </div>
    );
  }

  return (
    <div className="cp-card" style={{ maxWidth: 720 }}>
      <div className="cp-card-header">
        <div className="cp-modal-title-group">
          <div className="cp-modal-icon-circle">
            <User size={20} />
          </div>
          <div>
            <h3>My CarePulse Profile</h3>
            <p className="cp-card-sub">
              Signed in as {user?.email} &bull; Role: <strong>{user?.role?.toUpperCase()}</strong>
            </p>
          </div>
        </div>
        <span className="cp-chip">
          <ShieldCheck size={14} style={{ marginRight: 5 }} /> Verified Account
        </span>
      </div>

      {message && (
        <div className="cp-alert cp-alert-success" style={{ marginBottom: 14 }}>
          <CheckCircle2 size={16} />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="cp-alert cp-alert-error" style={{ marginBottom: 14 }}>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="cp-auth-form">
        <div className="cp-form-grid-2">
          <div className="cp-form-group">
            <label htmlFor="prof-name">Full Name</label>
            <input
              id="prof-name"
              type="text"
              className="cp-plain-input"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="cp-form-group">
            <label htmlFor="prof-phone">Phone Number</label>
            <input
              id="prof-phone"
              type="text"
              className="cp-plain-input"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            />
          </div>
        </div>

        {user?.role === 'doctor' && (
          <div className="cp-form-grid-2">
            <div className="cp-form-group">
              <label htmlFor="prof-spec">Specialization</label>
              <input
                id="prof-spec"
                type="text"
                className="cp-plain-input"
                value={form.specialization}
                onChange={(e) => setForm((p) => ({ ...p, specialization: e.target.value }))}
              />
            </div>
            <div className="cp-form-group">
              <label htmlFor="prof-dept">Department</label>
              <input
                id="prof-dept"
                type="text"
                className="cp-plain-input"
                value={form.department}
                onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
              />
            </div>
          </div>
        )}

        {user?.role === 'patient' && (
          <div className="cp-form-grid-3">
            <div className="cp-form-group">
              <label htmlFor="prof-age">Age</label>
              <input
                id="prof-age"
                type="number"
                className="cp-plain-input"
                value={form.age}
                onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
              />
            </div>
            <div className="cp-form-group">
              <label htmlFor="prof-gender">Gender</label>
              <select
                id="prof-gender"
                className="cp-plain-input"
                value={form.gender}
                onChange={(e) => setForm((p) => ({ ...p, gender: e.target.value }))}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="cp-form-group">
              <label htmlFor="prof-blood">Blood Group</label>
              <select
                id="prof-blood"
                className="cp-plain-input"
                value={form.bloodGroup}
                onChange={(e) => setForm((p) => ({ ...p, bloodGroup: e.target.value }))}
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

        <div style={{ marginTop: 8 }}>
          <button type="submit" className="cp-btn cp-btn-primary" disabled={saving}>
            <Save size={16} />
            <span>{saving ? 'Saving...' : 'Update Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
