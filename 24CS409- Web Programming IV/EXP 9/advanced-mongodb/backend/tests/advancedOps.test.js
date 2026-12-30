const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcryptjs');

process.env.JWT_SECRET = 'test_exp9_secret';
process.env.JWT_EXPIRES_IN = '1d';

const app = require('../server');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Alert = require('../models/Alert');
const {
  escapeRegex,
  buildWardVitalAnalyticsPipeline,
  buildPatientQueryPipeline,
  buildReadingSummaryPipeline
} = require('../utils/aggregationQueries');

test('escapeRegex escapes special regex characters safely', () => {
  assert.equal(escapeRegex('PT-1001.*(ICU)'), 'PT-1001\\.\\*\\(ICU\\)');
});

test('buildWardVitalAnalyticsPipeline includes $group, $project, and $sort stages', () => {
  const pipeline = buildWardVitalAnalyticsPipeline();
  assert.equal(pipeline.length, 3);
  assert.ok(pipeline[0].$group);
  assert.equal(pipeline[0].$group._id, '$ward');
  assert.ok(pipeline[1].$project);
  assert.deepEqual(pipeline[2].$sort, { criticalCount: -1, patientCount: -1 });
});

test('buildPatientQueryPipeline builds $match, $lookup, $sort, and $facet pagination stages', () => {
  const pipeline = buildPatientQueryPipeline({
    search: 'Robert',
    status: 'Critical',
    sortBy: 'latestVitals.heartRate',
    sortOrder: 'desc',
    page: 2,
    limit: 3
  });

  const matchStage = pipeline[0].$match;
  assert.equal(matchStage.monitoringStatus, 'Critical');
  assert.equal(matchStage.$or.length, 4);
  assert.equal(pipeline[1].$lookup.from, 'doctors');
  assert.deepEqual(pipeline[4].$sort, { 'latestVitals.heartRate': -1, _id: 1 });
  assert.deepEqual(pipeline[5].$facet.data, [{ $skip: 3 }, { $limit: 3 }]);
});

test('buildReadingSummaryPipeline filters by date range when provided', () => {
  const pipeline = buildReadingSummaryPipeline('65f000000000000000000101', '2026-01-01', '2026-12-31');
  assert.ok(pipeline[0].$match.recordedAt.$gte instanceof Date);
  assert.ok(pipeline[0].$match.recordedAt.$lte instanceof Date);
  assert.ok(pipeline[1].$group.avgHeartRate);
});

test('GET /api/analytics/wards and /api/analytics/patients return aggregated results', async () => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  const adminUser = {
    _id: '65f000000000000000000090',
    name: 'Admin',
    email: 'admin@carepulse.com',
    password: await bcrypt.hash('Password123!', 10),
    role: 'admin',
    isActive: true,
    async matchPassword(p) { return bcrypt.compare(p, this.password); },
    async save() { return this; }
  };

  const origUserFindOne = User.findOne;
  const origUserFindById = User.findById;
  const origPatientAgg = Patient.aggregate;
  const origAlertAgg = Alert.aggregate;

  User.findOne = () => ({ select: async () => adminUser });
  User.findById = () => ({ select: async () => adminUser });
  Patient.aggregate = async (pipeline) => {
    if (pipeline.some((s) => s.$facet)) {
      return [{ data: [{ patientId: 'PT-1001', name: 'Robert Carter' }], totalCount: [{ count: 1 }] }];
    }
    return [{ ward: 'Cardiac ICU', patientCount: 2, avgHeartRate: 118, criticalCount: 2 }];
  };
  Alert.aggregate = async () => [{ type: 'High Heart Rate', severity: 'Critical', acknowledged: false, count: 1 }];

  try {
    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@carepulse.com', password: 'Password123!', role: 'admin' })
    });
    const { token } = await loginRes.json();

    const wardsRes = await fetch(`${baseUrl}/api/analytics/wards`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(wardsRes.status, 200);
    const wardsBody = await wardsRes.json();
    assert.equal(wardsBody.wardAnalytics[0].ward, 'Cardiac ICU');

    const patRes = await fetch(`${baseUrl}/api/analytics/patients?page=1&limit=5&status=Critical`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    assert.equal(patRes.status, 200);
    const patBody = await patRes.json();
    assert.equal(patBody.pagination.total, 1);
    assert.equal(patBody.patients[0].patientId, 'PT-1001');
  } finally {
    User.findOne = origUserFindOne;
    User.findById = origUserFindById;
    Patient.aggregate = origPatientAgg;
    Alert.aggregate = origAlertAgg;
    await new Promise((resolve) => server.close(resolve));
  }
});
