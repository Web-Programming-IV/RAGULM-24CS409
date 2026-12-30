const dotenv = require('dotenv');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const HealthReading = require('../models/HealthReading');
const Alert = require('../models/Alert');
const Report = require('../models/Report');
const Setting = require('../models/Setting');
const MedicalHistory = require('../models/MedicalHistory');

dotenv.config();

/**
 * Seed realistic CarePulse data into MongoDB.
 * @param {boolean} forceReset - When true, clears existing collections first.
 */
const seedDatabase = async (forceReset = false) => {
  const existingUsers = await User.countDocuments();
  if (!forceReset && existingUsers > 0) {
    console.log('CarePulse database already contains data. Skipping seed.');
    return;
  }

  if (forceReset) {
    await Promise.all([
      User.deleteMany({}),
      Doctor.deleteMany({}),
      Patient.deleteMany({}),
      HealthReading.deleteMany({}),
      Alert.deleteMany({}),
      Report.deleteMany({}),
      MedicalHistory.deleteMany({}),
      Setting.deleteMany({})
    ]);
  }

  // 1. Admin Account
  const adminUser = await User.create({
    name: 'Dr. Elena Vance (Admin)',
    email: 'admin@carepulse.com',
    password: 'Password123!',
    role: 'admin',
    phone: '+1 (555) 210-4400'
  });

  // 2. Doctor Accounts
  const doctorSeeds = [
    {
      name: 'Dr. Marcus Sterling',
      email: 'doctor@carepulse.com',
      phone: '+1 (555) 311-8890',
      doctorId: 'DOC-1001',
      specialization: 'Cardiology',
      department: 'Cardiac ICU',
      experienceYears: 12,
      status: 'On Duty'
    },
    {
      name: 'Dr. Priya Nair',
      email: 'priya.nair@carepulse.com',
      phone: '+1 (555) 311-8891',
      doctorId: 'DOC-1002',
      specialization: 'Pulmonology',
      department: 'Respiratory Care',
      experienceYears: 9,
      status: 'Available'
    },
    {
      name: 'Dr. Lucas Bennett',
      email: 'lucas.bennett@carepulse.com',
      phone: '+1 (555) 311-8892',
      doctorId: 'DOC-1003',
      specialization: 'Internal Medicine',
      department: 'General Ward',
      experienceYears: 7,
      status: 'In Consultation'
    }
  ];

  const createdDoctors = [];
  for (const doc of doctorSeeds) {
    const user = await User.create({
      name: doc.name,
      email: doc.email,
      password: 'Password123!',
      role: 'doctor',
      phone: doc.phone
    });
    const doctorDoc = await Doctor.create({
      user: user._id,
      doctorId: doc.doctorId,
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      specialization: doc.specialization,
      department: doc.department,
      experienceYears: doc.experienceYears,
      status: doc.status
    });
    createdDoctors.push(doctorDoc);
  }

  // 3. Patient Accounts + Latest Vitals
  const patientSeeds = [
    {
      patientId: 'PT-1001',
      name: 'Robert Carter',
      email: 'patient@carepulse.com',
      age: 62,
      gender: 'Male',
      bloodGroup: 'A+',
      phone: '+1 (555) 401-1001',
      ward: 'Cardiac ICU - Bed 04',
      condition: 'Post-Op Atrial Monitoring',
      monitoringStatus: 'Critical',
      doctorIdx: 0,
      latestVitals: { heartRate: 122, spo2: 91, temperature: 38.4, systolicBP: 158, diastolicBP: 96 },
      medicalHistory: [
        { condition: 'Hypertension', diagnosedYear: '2019', notes: 'Controlled with beta-blockers' },
        { condition: 'Atrial Fibrillation', diagnosedYear: '2024', notes: 'Continuous telemetry required' }
      ]
    },
    {
      patientId: 'PT-1002',
      name: 'Sophia Martinez',
      email: 'sophia.martinez@carepulse.com',
      age: 45,
      gender: 'Female',
      bloodGroup: 'O+',
      phone: '+1 (555) 401-1002',
      ward: 'Respiratory Ward - Bed 12',
      condition: 'Acute Bronchitis Recovery',
      monitoringStatus: 'Warning',
      doctorIdx: 1,
      latestVitals: { heartRate: 98, spo2: 92, temperature: 37.9, systolicBP: 128, diastolicBP: 84 },
      medicalHistory: [
        { condition: 'Mild Asthma', diagnosedYear: '2016', notes: 'Uses rescue inhaler PRN' }
      ]
    },
    {
      patientId: 'PT-1003',
      name: 'James Holloway',
      email: 'james.holloway@carepulse.com',
      age: 54,
      gender: 'Male',
      bloodGroup: 'B+',
      phone: '+1 (555) 401-1003',
      ward: 'General Ward - Bed 07',
      condition: 'Routine Post-Surgery Observation',
      monitoringStatus: 'Normal',
      doctorIdx: 2,
      latestVitals: { heartRate: 74, spo2: 98, temperature: 36.8, systolicBP: 118, diastolicBP: 76 },
      medicalHistory: [
        { condition: 'Appendectomy', diagnosedYear: '2026', notes: 'Recovering normally' }
      ]
    },
    {
      patientId: 'PT-1004',
      name: 'Amara Okafor',
      email: 'amara.okafor@carepulse.com',
      age: 34,
      gender: 'Female',
      bloodGroup: 'AB+',
      phone: '+1 (555) 401-1004',
      ward: 'General Ward - Bed 09',
      condition: 'Infectious Fever Monitoring',
      monitoringStatus: 'Warning',
      doctorIdx: 2,
      latestVitals: { heartRate: 104, spo2: 96, temperature: 38.6, systolicBP: 122, diastolicBP: 80 },
      medicalHistory: [
        { condition: 'Viral Pyrexia', diagnosedYear: '2026', notes: 'Antipyretic therapy active' }
      ]
    },
    {
      patientId: 'PT-1005',
      name: 'David Chen',
      email: 'david.chen@carepulse.com',
      age: 71,
      gender: 'Male',
      bloodGroup: 'O-',
      phone: '+1 (555) 401-1005',
      ward: 'Cardiac ICU - Bed 02',
      condition: 'Hypertensive Crisis Recovery',
      monitoringStatus: 'Critical',
      doctorIdx: 0,
      latestVitals: { heartRate: 114, spo2: 94, temperature: 37.2, systolicBP: 172, diastolicBP: 102 },
      medicalHistory: [
        { condition: 'Chronic Hypertension', diagnosedYear: '2014', notes: 'IV antihypertensive titration' },
        { condition: 'Type 2 Diabetes', diagnosedYear: '2018', notes: 'Blood glucose monitored q4h' }
      ]
    },
    {
      patientId: 'PT-1006',
      name: 'Hannah Lindqvist',
      email: 'hannah.lindqvist@carepulse.com',
      age: 29,
      gender: 'Female',
      bloodGroup: 'A-',
      phone: '+1 (555) 401-1006',
      ward: 'Observation Unit - Bed 03',
      condition: 'Dehydration & Recovery',
      monitoringStatus: 'Normal',
      doctorIdx: 1,
      latestVitals: { heartRate: 72, spo2: 99, temperature: 36.6, systolicBP: 112, diastolicBP: 74 },
      medicalHistory: []
    }
  ];

  const createdPatients = [];
  for (const pt of patientSeeds) {
    const user = await User.create({
      name: pt.name,
      email: pt.email,
      password: 'Password123!',
      role: 'patient',
      phone: pt.phone
    });

    const patientDoc = await Patient.create({
      user: user._id,
      patientId: pt.patientId,
      name: pt.name,
      email: pt.email,
      age: pt.age,
      gender: pt.gender,
      bloodGroup: pt.bloodGroup,
      phone: pt.phone,
      ward: pt.ward,
      condition: pt.condition,
      medicalHistory: pt.medicalHistory,
      assignedDoctor: createdDoctors[pt.doctorIdx]._id,
      monitoringStatus: pt.monitoringStatus,
      isActivelyMonitored: true,
      latestVitals: {
        ...pt.latestVitals,
        recordedAt: new Date()
      }
    });
    createdPatients.push(patientDoc);

    if (pt.medicalHistory.length > 0) {
      await MedicalHistory.insertMany(
        pt.medicalHistory.map((mh) => ({
          patient: patientDoc._id,
          doctor: createdDoctors[pt.doctorIdx]._id,
          condition: mh.condition,
          diagnosedYear: mh.diagnosedYear,
          notes: mh.notes,
          status: 'Active',
          recordedBy: adminUser._id
        }))
      );
    }
  }

  // 4. Time-Series Health Readings (8 intervals over the past 4 hours)
  const now = Date.now();
  const readingDocs = [];
  for (let step = 7; step >= 0; step--) {
    const timestamp = new Date(now - step * 30 * 60 * 1000);
    for (const pt of createdPatients) {
      const jitter = (step % 3) - 1;
      readingDocs.push({
        patient: pt._id,
        heartRate: Math.max(55, pt.latestVitals.heartRate - step + jitter * 2),
        spo2: Math.min(100, Math.max(88, pt.latestVitals.spo2 + (step % 2 === 0 ? 1 : 0))),
        temperature: Number((pt.latestVitals.temperature - step * 0.05).toFixed(1)),
        systolicBP: pt.latestVitals.systolicBP - step,
        diastolicBP: pt.latestVitals.diastolicBP - Math.floor(step / 2),
        status: pt.monitoringStatus,
        recordedBy: adminUser._id,
        recordedAt: timestamp
      });
    }
  }
  await HealthReading.insertMany(readingDocs);

  // 5. Alerts (High heart rate, Low SpO2, High temperature, Abnormal blood pressure)
  await Alert.insertMany([
    {
      patient: createdPatients[0]._id,
      patientName: createdPatients[0].name,
      patientCode: createdPatients[0].patientId,
      type: 'High Heart Rate',
      severity: 'Critical',
      metricValue: '122 BPM',
      message: 'Resting heart rate exceeded critical threshold (> 115 BPM) in Cardiac ICU.',
      acknowledged: false
    },
    {
      patient: createdPatients[0]._id,
      patientName: createdPatients[0].name,
      patientCode: createdPatients[0].patientId,
      type: 'Low SpO2',
      severity: 'Critical',
      metricValue: '91 %',
      message: 'Oxygen saturation dropped below 92%. Supplemental oxygen check advised.',
      acknowledged: false
    },
    {
      patient: createdPatients[4]._id,
      patientName: createdPatients[4].name,
      patientCode: createdPatients[4].patientId,
      type: 'Abnormal Blood Pressure',
      severity: 'Critical',
      metricValue: '172/102 mmHg',
      message: 'Systolic and diastolic blood pressure elevated above safe threshold.',
      acknowledged: false
    },
    {
      patient: createdPatients[3]._id,
      patientName: createdPatients[3].name,
      patientCode: createdPatients[3].patientId,
      type: 'High Temperature',
      severity: 'Warning',
      metricValue: '38.6 °C',
      message: 'Body temperature indicates febrile spike above 38.0 °C.',
      acknowledged: false
    },
    {
      patient: createdPatients[1]._id,
      patientName: createdPatients[1].name,
      patientCode: createdPatients[1].patientId,
      type: 'Low SpO2',
      severity: 'Warning',
      metricValue: '92 %',
      message: 'SpO2 trending slightly below normal target (95%).',
      acknowledged: true,
      acknowledgedBy: adminUser._id,
      acknowledgedAt: new Date(now - 20 * 60 * 1000)
    }
  ]);

  // 6. Reports
  await Report.insertMany([
    {
      reportId: 'RPT-2026-01',
      patient: createdPatients[0]._id,
      doctor: createdDoctors[0]._id,
      title: 'Cardiac Telemetry & SpO2 Summary',
      summary: 'Patient showing intermittent tachycardia (122 BPM) and mild desaturation (91%).',
      vitalsSnapshot: {
        heartRate: 122,
        spo2: 91,
        temperature: 38.4,
        bloodPressure: '158/96 mmHg'
      },
      recommendations: 'Continue telemetry, titrate oxygen support, re-evaluate in 30 minutes.',
      generatedBy: adminUser._id
    },
    {
      reportId: 'RPT-2026-02',
      patient: createdPatients[2]._id,
      doctor: createdDoctors[2]._id,
      title: 'Post-Operative Recovery Clearance',
      summary: 'All vital parameters remain within normal clinical range.',
      vitalsSnapshot: {
        heartRate: 74,
        spo2: 98,
        temperature: 36.8,
        bloodPressure: '118/76 mmHg'
      },
      recommendations: 'Maintain routine observation every 4 hours.',
      generatedBy: adminUser._id
    }
  ]);

  // 7. Global Threshold Settings
  await Setting.create({
    key: 'global',
    hospitalName: 'CarePulse Medical Center',
    highHeartRateThreshold: 100,
    lowHeartRateThreshold: 55,
    lowSpo2Threshold: 94,
    highTemperatureThreshold: 37.8,
    highSystolicBPThreshold: 140,
    highDiastolicBPThreshold: 90,
    autoRefreshSeconds: 30,
    emailAlertsEnabled: true
  });

  console.log('CarePulse seed data created successfully.');
};

if (require.main === module) {
  connectDB()
    .then(() => seedDatabase(true))
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
