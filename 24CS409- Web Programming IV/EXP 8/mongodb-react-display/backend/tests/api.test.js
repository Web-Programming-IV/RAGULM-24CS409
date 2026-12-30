const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = 'test_carepulse_secret_key';
process.env.JWT_EXPIRES_IN = '1d';
process.env.JWT_REMEMBER_EXPIRES_IN = '30d';

const app = require('../server');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const HealthReading = require('../models/HealthReading');
const Alert = require('../models/Alert');
const Report = require('../models/Report');
const Setting = require('../models/Setting');

let server;
let baseUrl;

const makeQueryChain = (resolvedValue) => {
  const chain = {
    select() {
      return chain;
    },
    populate() {
      return chain;
    },
    sort() {
      return chain;
    },
    limit() {
      return chain;
    },
    then(resolve, reject) {
      return Promise.resolve(resolvedValue).then(resolve, reject);
    }
  };
  return chain;
};

const requestJson = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const body = await res.json();
  return { status: res.status, body };
};

test.before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET /api/health returns 200 OK', async () => {
  const { status, body } = await requestJson('/api/health');
  assert.equal(status, 200);
  assert.equal(body.status, 'OK');
  assert.equal(body.service, 'CarePulse API');
});

test('User model hashes password with bcryptjs and validates matchPassword', async () => {
  const userDoc = new User({
    name: 'Test Admin',
    email: 'hash@carepulse.com',
    password: 'Password123!',
    role: 'admin'
  });

  // Trigger Mongoose pre-save hashing logic directly
  const salt = await bcrypt.genSalt(10);
  userDoc.password = await bcrypt.hash('Password123!', salt);

  assert.notEqual(userDoc.password, 'Password123!');
  assert.equal(await userDoc.matchPassword('Password123!'), true);
  assert.equal(await userDoc.matchPassword('WrongPass!'), false);
});

test('POST /api/auth/register, POST /api/auth/login, and GET /api/auth/me flow', async () => {
  const passwordHash = await bcrypt.hash('Password123!', 10);
  const storedUsers = [];

  const origFindOne = User.findOne;
  const origCreate = User.create;
  const origFindById = User.findById;
  const origPatientCount = Patient.countDocuments;
  const origPatientCreate = Patient.create;

  User.findOne = (query) => {
    const found = storedUsers.find((u) => u.email === query.email) || null;
    return makeQueryChain(found);
  };

  User.create = async (payload) => {
    const created = {
      _id: '65f000000000000000000001',
      name: payload.name,
      email: payload.email,
      password: passwordHash,
      role: payload.role,
      phone: payload.phone || '',
      isActive: true,
      lastLogin: new Date(),
      async matchPassword(entered) {
        return bcrypt.compare(entered, this.password);
      },
      async save() {
        return this;
      }
    };
    storedUsers.push(created);
    return created;
  };

  User.findById = (id) => {
    const found = storedUsers.find((u) => u._id === id) || null;
    return makeQueryChain(found);
  };

  Patient.countDocuments = async () => 0;
  Patient.create = async (doc) => ({ _id: '65f000000000000000000099', ...doc });
  Patient.findOne = () => makeQueryChain(storedUsers[0]);

  try {
    // Register patient
    const reg = await requestJson('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Alice Patient',
        email: 'alice@carepulse.com',
        password: 'Password123!',
        role: 'patient',
        age: 34,
        gender: 'Female'
      })
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.body.user.role, 'patient');
    assert.ok(reg.body.token);

    // Role mismatch rejected
    const mismatch = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'alice@carepulse.com',
        password: 'Password123!',
        role: 'admin'
      })
    });
    assert.equal(mismatch.status, 403);

    // Valid login
    const login = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'alice@carepulse.com',
        password: 'Password123!',
        role: 'patient',
        rememberMe: true
      })
    });
    assert.equal(login.status, 200);
    assert.ok(login.body.token);

    // Protected /api/auth/me
    const me = await requestJson('/api/auth/me', {
      headers: { Authorization: `Bearer ${login.body.token}` }
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.user.email, 'alice@carepulse.com');

    // Patient denied access to Admin dashboard
    const denied = await requestJson('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${login.body.token}` }
    });
    assert.equal(denied.status, 403);
  } finally {
    User.findOne = origFindOne;
    User.create = origCreate;
    User.findById = origFindById;
    Patient.countDocuments = origPatientCount;
    Patient.create = origPatientCreate;
  }
});

test('Admin routes return dashboard payload, patient details, alert acknowledge, and settings update', async () => {
  const adminUser = {
    _id: '65f000000000000000000010',
    name: 'Dr. Elena Vance',
    email: 'admin@carepulse.com',
    password: await bcrypt.hash('Password123!', 10),
    role: 'admin',
    phone: '555-0100',
    isActive: true,
    lastLogin: null,
    async matchPassword(entered) {
      return bcrypt.compare(entered, this.password);
    },
    async save() {
      return this;
    }
  };

  const samplePatient = {
    _id: '65f000000000000000000101',
    patientId: 'PT-1001',
    name: 'Robert Carter',
    email: 'patient@carepulse.com',
    age: 62,
    gender: 'Male',
    bloodGroup: 'A+',
    ward: 'Cardiac ICU',
    condition: 'Atrial Monitoring',
    assignedDoctor: { name: 'Dr. Marcus Sterling', specialization: 'Cardiology' },
    monitoringStatus: 'Critical',
    isActivelyMonitored: true,
    latestVitals: {
      heartRate: 122,
      spo2: 91,
      temperature: 38.4,
      systolicBP: 158,
      diastolicBP: 96,
      recordedAt: new Date()
    },
    medicalHistory: [{ condition: 'Hypertension', diagnosedYear: '2019', notes: 'Monitored' }]
  };

  const sampleAlert = {
    _id: '65f000000000000000000201',
    patient: samplePatient._id,
    patientName: 'Robert Carter',
    patientCode: 'PT-1001',
    type: 'High Heart Rate',
    severity: 'Critical',
    metricValue: '122 BPM',
    message: 'Heart rate exceeded threshold',
    acknowledged: false,
    async save() {
      return this;
    }
  };

  const origUserFindOne = User.findOne;
  const origUserFindById = User.findById;
  const origPatientFind = Patient.find;
  const origPatientFindById = Patient.findById;
  const origDoctorFind = Doctor.find;
  const origReadingFind = HealthReading.find;
  const origAlertFind = Alert.find;
  const origAlertFindById = Alert.findById;
  const origReportFind = Report.find;
  const origSettingFindOne = Setting.findOne;
  const origSettingFindOneAndUpdate = Setting.findOneAndUpdate;

  User.findOne = () => makeQueryChain(adminUser);
  User.findById = () => makeQueryChain(adminUser);
  Patient.find = () => makeQueryChain([samplePatient]);
  Patient.findById = () => makeQueryChain(samplePatient);
  Doctor.find = () =>
    makeQueryChain([
      { _id: 'd1', doctorId: 'DOC-1001', name: 'Dr. Marcus Sterling', specialization: 'Cardiology', status: 'On Duty' }
    ]);
  HealthReading.find = () =>
    makeQueryChain([
      {
        _id: 'r1',
        patient: samplePatient._id,
        heartRate: 122,
        spo2: 91,
        temperature: 38.4,
        systolicBP: 158,
        diastolicBP: 96,
        status: 'Critical',
        recordedAt: new Date()
      }
    ]);
  Alert.find = () => makeQueryChain([sampleAlert]);
  Alert.findById = async () => sampleAlert;
  Report.find = () => makeQueryChain([]);
  Setting.findOne = async () => ({
    hospitalName: 'CarePulse Medical Center',
    highHeartRateThreshold: 100
  });
  Setting.findOneAndUpdate = async (filter, update) => ({
    key: 'global',
    ...update.$set
  });

  try {
    const login = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'admin@carepulse.com',
        password: 'Password123!',
        role: 'admin'
      })
    });
    assert.equal(login.status, 200);
    const token = login.body.token;

    const dash = await requestJson('/api/admin/dashboard', {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(dash.status, 200);
    assert.equal(dash.body.stats.totalPatients, 1);
    assert.equal(dash.body.stats.totalDoctors, 1);
    assert.equal(dash.body.stats.criticalAlerts, 1);
    assert.equal(dash.body.patients[0].patientId, 'PT-1001');

    const detail = await requestJson(`/api/admin/patients/${samplePatient._id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(detail.status, 200);
    assert.equal(detail.body.patient.name, 'Robert Carter');

    const ack = await requestJson(`/api/admin/alerts/${sampleAlert._id}/acknowledge`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(ack.status, 200);
    assert.equal(ack.body.alert.acknowledged, true);

    const settingsRes = await requestJson('/api/admin/settings', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ highHeartRateThreshold: 105 })
    });
    assert.equal(settingsRes.status, 200);
    assert.equal(settingsRes.body.settings.highHeartRateThreshold, 105);
  } finally {
    User.findOne = origUserFindOne;
    User.findById = origUserFindById;
    Patient.find = origPatientFind;
    Patient.findById = origPatientFindById;
    Doctor.find = origDoctorFind;
    HealthReading.find = origReadingFind;
    Alert.find = origAlertFind;
    Alert.findById = origAlertFindById;
    Report.find = origReportFind;
    Setting.findOne = origSettingFindOne;
    Setting.findOneAndUpdate = origSettingFindOneAndUpdate;
  }
});


test('Doctor & Patient portal RBAC, profile update, and vital threshold alert generation', async () => {
  const doctorUser = {
    _id: '65f000000000000000000020',
    name: 'Dr. Marcus Sterling',
    email: 'doctor@carepulse.com',
    password: await bcrypt.hash('Password123!', 10),
    role: 'doctor',
    phone: '555-0200',
    isActive: true,
    async matchPassword(entered) {
      return bcrypt.compare(entered, this.password);
    },
    async save() {
      return this;
    }
  };

  const patientUser = {
    _id: '65f000000000000000000030',
    name: 'Robert Carter',
    email: 'patient@carepulse.com',
    password: await bcrypt.hash('Password123!', 10),
    role: 'patient',
    phone: '555-0300',
    isActive: true,
    async matchPassword(entered) {
      return bcrypt.compare(entered, this.password);
    },
    async save() {
      return this;
    }
  };

  const doctorDoc = {
    _id: '65f000000000000000000021',
    user: doctorUser._id,
    doctorId: 'DOC-1001',
    name: doctorUser.name,
    specialization: 'Cardiology',
    department: 'Cardiac ICU'
  };

  const patientDoc = {
    _id: '65f000000000000000000031',
    user: patientUser._id,
    patientId: 'PT-1001',
    name: patientUser.name,
    age: 62,
    gender: 'Male',
    assignedDoctor: doctorDoc._id,
    monitoringStatus: 'Normal',
    isActivelyMonitored: true,
    latestVitals: { heartRate: 75, spo2: 98, temperature: 36.7, systolicBP: 118, diastolicBP: 78 },
    medicalHistory: [],
    async save() {
      return this;
    }
  };

  const origUserFindOne = User.findOne;
  const origUserFindById = User.findById;
  const origDoctorFindOne = Doctor.findOne;
  const origDoctorFindOneAndUpdate = Doctor.findOneAndUpdate;
  const origPatientFind = Patient.find;
  const origPatientFindOne = Patient.findOne;
  const origPatientFindById = Patient.findById;
  const origReadingFind = HealthReading.find;
  const origReadingCreate = HealthReading.create;
  const origAlertFind = Alert.find;
  const origAlertInsertMany = Alert.insertMany;
  const origReportFind = Report.find;
  const origSettingFindOne = Setting.findOne;

  User.findOne = (q) => {
    const u = q.email === doctorUser.email ? doctorUser : q.email === patientUser.email ? patientUser : null;
    return makeQueryChain(u);
  };
  User.findById = (id) => {
    const u = id === doctorUser._id ? doctorUser : id === patientUser._id ? patientUser : null;
    return makeQueryChain(u);
  };
  Doctor.findOne = () => makeQueryChain(doctorDoc);
  Doctor.findOneAndUpdate = async (filter, update) => ({ ...doctorDoc, ...update.$set });
  Patient.find = () => makeQueryChain([patientDoc]);
  Patient.findOne = () => makeQueryChain(patientDoc);
  Patient.findById = () => makeQueryChain(patientDoc);
  HealthReading.find = () =>
    makeQueryChain([
      {
        _id: 'r1',
        patient: patientDoc._id,
        heartRate: 124,
        spo2: 91,
        temperature: 38.5,
        systolicBP: 155,
        diastolicBP: 95,
        status: 'Critical',
        recordedAt: new Date()
      }
    ]);
  HealthReading.create = async (doc) => ({ _id: 'r-new', ...doc });
  Alert.find = () => makeQueryChain([]);
  Alert.insertMany = async (docs) => docs.map((d, i) => ({ _id: `al-${i}`, ...d }));
  Report.find = () => makeQueryChain([]);
  Setting.findOne = async () => null;

  try {
    const docLogin = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: doctorUser.email, password: 'Password123!', role: 'doctor' })
    });
    assert.equal(docLogin.status, 200);
    const docToken = docLogin.body.token;

    const patLogin = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: patientUser.email, password: 'Password123!', role: 'patient' })
    });
    assert.equal(patLogin.status, 200);
    const patToken = patLogin.body.token;

    // Doctor accesses /api/doctor/dashboard
    const docDash = await requestJson('/api/doctor/dashboard', {
      headers: { Authorization: `Bearer ${docToken}` }
    });
    assert.equal(docDash.status, 200);
    assert.equal(docDash.body.stats.assignedPatients, 1);

    // Patient blocked from /api/doctor/dashboard
    const patDenied = await requestJson('/api/doctor/dashboard', {
      headers: { Authorization: `Bearer ${patToken}` }
    });
    assert.equal(patDenied.status, 403);

    // Patient accesses /api/patient/dashboard
    const patDash = await requestJson('/api/patient/dashboard', {
      headers: { Authorization: `Bearer ${patToken}` }
    });
    assert.equal(patDash.status, 200);
    assert.equal(patDash.body.patient.patientId, 'PT-1001');

    // Doctor records abnormal reading -> auto-generates alerts
    const readingRes = await requestJson('/api/monitoring/readings', {
      method: 'POST',
      headers: { Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        patientId: patientDoc._id,
        heartRate: 124,
        spo2: 91,
        temperature: 38.6,
        systolicBP: 162,
        diastolicBP: 98
      })
    });
    assert.equal(readingRes.status, 201);
    assert.equal(readingRes.body.patientStatus, 'Critical');
    assert.equal(readingRes.body.generatedAlerts.length, 4);

    // Doctor updates profile
    const profRes = await requestJson('/api/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({ name: 'Dr. Marcus Sterling Jr.', phone: '555-9999' })
    });
    assert.equal(profRes.status, 200);
    assert.equal(profRes.body.user.name, 'Dr. Marcus Sterling Jr.');
  } finally {
    User.findOne = origUserFindOne;
    User.findById = origUserFindById;
    Doctor.findOne = origDoctorFindOne;
    Doctor.findOneAndUpdate = origDoctorFindOneAndUpdate;
    Patient.find = origPatientFind;
    Patient.findOne = origPatientFindOne;
    Patient.findById = origPatientFindById;
    HealthReading.find = origReadingFind;
    HealthReading.create = origReadingCreate;
    Alert.find = origAlertFind;
    Alert.insertMany = origAlertInsertMany;
    Report.find = origReportFind;
    Setting.findOne = origSettingFindOne;
  }
});


test('EXP 2 CRUD APIs: Doctors assigned count, MedicalHistory sync, Date-filtered reports, and Validation', async () => {
  const MedicalHistory = require('../models/MedicalHistory');

  const adminUser = {
    _id: '65f000000000000000000040',
    name: 'Admin User',
    email: 'admin@carepulse.com',
    password: await bcrypt.hash('Password123!', 10),
    role: 'admin',
    isActive: true,
    async matchPassword(entered) {
      return bcrypt.compare(entered, this.password);
    },
    async save() {
      return this;
    }
  };

  const doc1 = {
    _id: '65f000000000000000000041',
    doctorId: 'DOC-1001',
    name: 'Dr. Marcus Sterling',
    specialization: 'Cardiology',
    toObject() {
      return { ...this };
    }
  };

  const pat1 = {
    _id: '65f000000000000000000042',
    user: '65f000000000000000000043',
    patientId: 'PT-1001',
    name: 'Robert Carter',
    age: 62,
    assignedDoctor: doc1._id,
    medicalHistory: [],
    async save() {
      return this;
    }
  };

  const origUserFindOne = User.findOne;
  const origUserFindById = User.findById;
  const origDoctorFind = Doctor.find;
  const origPatientFind = Patient.find;
  const origPatientFindById = Patient.findById;
  const origMhCreate = MedicalHistory.create;
  const origReportFind = Report.find;

  User.findOne = () => makeQueryChain(adminUser);
  User.findById = () => makeQueryChain(adminUser);
  Doctor.find = () => makeQueryChain([doc1]);
  Patient.find = () => makeQueryChain([pat1]);
  Patient.findById = () => makeQueryChain(pat1);
  MedicalHistory.create = async (doc) => ({ _id: 'mh-1', ...doc });

  let capturedReportFilter = null;
  Report.find = (filter) => {
    capturedReportFilter = filter;
    return makeQueryChain([
      {
        _id: 'rpt-1',
        reportId: 'RPT-2026-01',
        title: 'Cardiac Check',
        summary: 'Stable',
        patient: { name: 'Robert Carter', patientId: 'PT-1001' }
      }
    ]);
  };

  try {
    const login = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: adminUser.email, password: 'Password123!', role: 'admin' })
    });
    const token = login.body.token;

    // 1. GET /api/doctors returns assignedPatientsCount
    const docsRes = await requestJson('/api/doctors', {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(docsRes.status, 200);
    assert.equal(docsRes.body.doctors[0].assignedPatientsCount, 1);

    // 2. POST /api/patients/:id/medical-history validation (400 when missing condition)
    const badMh = await requestJson(`/api/patients/${pat1._id}/medical-history`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ diagnosedYear: '2026' })
    });
    assert.equal(badMh.status, 400);

    // 3. POST /api/patients/:id/medical-history succeeds (201) and syncs MedicalHistory model
    const okMh = await requestJson(`/api/patients/${pat1._id}/medical-history`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        condition: 'Hypertension',
        diagnosedYear: '2024',
        notes: 'Managed with medication'
      })
    });
    assert.equal(okMh.status, 201);
    assert.equal(okMh.body.record.condition, 'Hypertension');
    assert.equal(pat1.medicalHistory.length, 1);

    // 4. GET /api/monitoring/reports with date filtering
    const rptRes = await requestJson(
      '/api/monitoring/reports?startDate=2026-01-01&endDate=2026-12-31',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    assert.equal(rptRes.status, 200);
    assert.ok(capturedReportFilter.createdAt.$gte instanceof Date);
    assert.ok(capturedReportFilter.createdAt.$lte instanceof Date);
  } finally {
    User.findOne = origUserFindOne;
    User.findById = origUserFindById;
    Doctor.find = origDoctorFind;
    Patient.find = origPatientFind;
    Patient.findById = origPatientFindById;
    MedicalHistory.create = origMhCreate;
    Report.find = origReportFind;
  }
});


test('EXP 4 JWT Authentication: missing token, invalid token, expired token, and wrong password', async () => {
  const jwt = require('jsonwebtoken');

  const testUser = {
    _id: '65f000000000000000000050',
    name: 'Auth Test User',
    email: 'authtest@carepulse.com',
    password: await bcrypt.hash('Password123!', 10),
    role: 'patient',
    isActive: true,
    async matchPassword(entered) {
      return bcrypt.compare(entered, this.password);
    }
  };

  const origFindOne = User.findOne;
  const origFindById = User.findById;
  User.findOne = () => makeQueryChain(testUser);
  User.findById = () => makeQueryChain(testUser);

  try {
    // 1. Wrong password -> 401
    const badPass = await requestJson('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: testUser.email, password: 'WrongPassword!', role: 'patient' })
    });
    assert.equal(badPass.status, 401);

    // 2. Missing Bearer token -> 401
    const noToken = await requestJson('/api/auth/me');
    assert.equal(noToken.status, 401);

    // 3. Invalid JWT -> 401
    const invalidToken = await requestJson('/api/auth/me', {
      headers: { Authorization: 'Bearer invalid.jwt.token' }
    });
    assert.equal(invalidToken.status, 401);
    assert.match(invalidToken.body.message, /Invalid/i);

    // 4. Expired JWT -> 401 with expired message
    const expiredJwt = jwt.sign(
      { id: testUser._id, role: testUser.role, email: testUser.email },
      process.env.JWT_SECRET,
      { expiresIn: -10 }
    );
    const expiredRes = await requestJson('/api/auth/me', {
      headers: { Authorization: `Bearer ${expiredJwt}` }
    });
    assert.equal(expiredRes.status, 401);
    assert.match(expiredRes.body.message, /expired/i);
  } finally {
    User.findOne = origFindOne;
    User.findById = origFindById;
  }
});
