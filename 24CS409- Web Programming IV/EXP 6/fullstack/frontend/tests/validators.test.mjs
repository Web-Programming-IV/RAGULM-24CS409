import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateEmail,
  validateLoginForm,
  validateName,
  validateReadingForm,
  validateRegisterForm
} from '../src/utils/validators.js';

test('validateEmail trims whitespace and rejects invalid emails', () => {
  assert.equal(validateEmail('   '), 'Email address is required.');
  assert.match(validateEmail('invalid-email'), /valid email/i);
  assert.equal(validateEmail('  admin@carepulse.com  '), '');
});

test('validateName checks minimum length and characters', () => {
  assert.equal(validateName('A'), 'Name must be at least 2 characters long.');
  assert.equal(validateName('Dr. Elena Vance'), '');
});

test('validateLoginForm catches empty fields', () => {
  const errs = validateLoginForm({ email: '', password: '' });
  assert.ok(errs.email);
  assert.ok(errs.password);
});

test('validateRegisterForm enforces password length, match, and patient age', () => {
  const errs = validateRegisterForm({
    name: 'Alice',
    email: 'alice@carepulse.com',
    password: '123',
    confirmPassword: '456',
    role: 'patient',
    age: '150'
  });
  assert.ok(errs.password);
  assert.ok(errs.confirmPassword);
  assert.ok(errs.age);
});

test('validateReadingForm blocks diastolic >= systolic blood pressure', () => {
  const errs = validateReadingForm({
    patientId: 'pt1',
    heartRate: 78,
    spo2: 98,
    temperature: 36.8,
    systolicBP: 110,
    diastolicBP: 120
  });
  assert.match(errs.diastolicBP, /lower than Systolic/i);
});
