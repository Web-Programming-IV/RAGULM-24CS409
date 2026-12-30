/**
 * Shared client-side form validation helpers for CarePulse (Experiment 5).
 * Always trims string inputs before checking rules.
 */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(rawEmail) {
  const email = String(rawEmail || '').trim();
  if (!email) return 'Email address is required.';
  if (!EMAIL_REGEX.test(email)) return 'Please enter a valid email address (e.g. name@carepulse.com).';
  return '';
}

export function validateName(rawName) {
  const name = String(rawName || '').trim();
  if (!name) return 'Full name is required.';
  if (name.length < 2) return 'Name must be at least 2 characters long.';
  if (!/^[a-zA-Z\s.'-]+$/.test(name)) {
    return 'Name can only contain letters, spaces, dots, hyphens, or apostrophes.';
  }
  return '';
}

export function validatePassword(rawPassword) {
  const password = String(rawPassword || '');
  if (!password.trim()) return 'Password is required.';
  if (password.length < 6) return 'Password must be at least 6 characters long.';
  return '';
}

export function validateConfirmPassword(password, confirmPassword) {
  if (!String(confirmPassword || '').trim()) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return '';
}

export function validateLoginForm({ email, password }) {
  const errors = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;

  if (!String(password || '').trim()) {
    errors.password = 'Password is required.';
  }
  return errors;
}

export function validateRegisterForm(formData) {
  const errors = {};

  const nameErr = validateName(formData.name);
  if (nameErr) errors.name = nameErr;

  const emailErr = validateEmail(formData.email);
  if (emailErr) errors.email = emailErr;

  const passErr = validatePassword(formData.password);
  if (passErr) errors.password = passErr;

  const confirmErr = validateConfirmPassword(formData.password, formData.confirmPassword);
  if (confirmErr) errors.confirmPassword = confirmErr;

  const phone = String(formData.phone || '').trim();
  if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
    errors.phone = 'Enter a valid phone number (7–20 digits/symbols).';
  }

  if (formData.role === 'patient') {
    const ageNum = Number(formData.age);
    if (!formData.age || Number.isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
      errors.age = 'Age must be between 1 and 120.';
    }
  }

  return errors;
}

export function validateReadingForm(form) {
  const errors = {};
  const hr = Number(form.heartRate);
  const spo2 = Number(form.spo2);
  const temp = Number(form.temperature);
  const sys = Number(form.systolicBP);
  const dia = Number(form.diastolicBP);

  if (!form.patientId) errors.patientId = 'Please select a patient.';
  if (Number.isNaN(hr) || hr < 20 || hr > 240) errors.heartRate = 'Heart rate must be 20–240 BPM.';
  if (Number.isNaN(spo2) || spo2 < 50 || spo2 > 100) errors.spo2 = 'SpO₂ must be 50–100%.';
  if (Number.isNaN(temp) || temp < 32 || temp > 44) errors.temperature = 'Temperature must be 32–44 °C.';
  if (Number.isNaN(sys) || sys < 60 || sys > 250) errors.systolicBP = 'Systolic BP must be 60–250 mmHg.';
  if (Number.isNaN(dia) || dia < 30 || dia > 150) errors.diastolicBP = 'Diastolic BP must be 30–150 mmHg.';
  if (!errors.systolicBP && !errors.diastolicBP && dia >= sys) {
    errors.diastolicBP = 'Diastolic BP must be lower than Systolic BP.';
  }
  return errors;
}
