const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const HealthReading = require('../models/HealthReading');
const Alert = require('../models/Alert');
const Report = require('../models/Report');
const Setting = require('../models/Setting');

/**
 * Format timestamp into short HH:MM label for Recharts timelines.
 */
const formatTimeLabel = (dateValue) => {
  const d = new Date(dateValue);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
};

/**
 * @desc    Get aggregated Admin Dashboard stats, charts, patients, doctors, alerts, and reports
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin only)
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const [patients, doctors, readings, alerts, reports, settingsDoc] = await Promise.all([
      Patient.find().populate('assignedDoctor', 'name specialization doctorId').sort({ createdAt: -1 }),
      Doctor.find().sort({ createdAt: -1 }),
      HealthReading.find().populate('patient', 'name patientId').sort({ recordedAt: 1 }).limit(80),
      Alert.find().sort({ acknowledged: 1, createdAt: -1 }).limit(30),
      Report.find()
        .populate('patient', 'name patientId')
        .populate('doctor', 'name specialization')
        .sort({ createdAt: -1 })
        .limit(20),
      Setting.findOne({ key: 'global' })
    ]);

    const totalPatients = patients.length;
    const totalDoctors = doctors.length;
    const activeMonitoring = patients.filter((p) => p.isActivelyMonitored).length;
    const criticalAlerts = alerts.filter((a) => !a.acknowledged && a.severity === 'Critical').length;

    // Average vital signs across monitored patients
    const vitalSummary = patients.length
      ? {
          heartRate: Math.round(
            patients.reduce((acc, p) => acc + (p.latestVitals?.heartRate || 0), 0) / patients.length
          ),
          spo2: Number(
            (patients.reduce((acc, p) => acc + (p.latestVitals?.spo2 || 0), 0) / patients.length).toFixed(1)
          ),
          temperature: Number(
            (patients.reduce((acc, p) => acc + (p.latestVitals?.temperature || 0), 0) / patients.length).toFixed(1)
          ),
          systolicBP: Math.round(
            patients.reduce((acc, p) => acc + (p.latestVitals?.systolicBP || 0), 0) / patients.length
          ),
          diastolicBP: Math.round(
            patients.reduce((acc, p) => acc + (p.latestVitals?.diastolicBP || 0), 0) / patients.length
          )
        }
      : {
          heartRate: 0,
          spo2: 0,
          temperature: 0,
          systolicBP: 0,
          diastolicBP: 0
        };

    // Group readings into time buckets for clear Recharts time-series charts
    const bucketMap = new Map();
    readings.forEach((r) => {
      const label = formatTimeLabel(r.recordedAt);
      if (!bucketMap.has(label)) {
        bucketMap.set(label, {
          time: label,
          heartRates: [],
          spo2s: [],
          temps: [],
          systolics: []
        });
      }
      const bucket = bucketMap.get(label);
      bucket.heartRates.push(r.heartRate);
      bucket.spo2s.push(r.spo2);
      bucket.temps.push(r.temperature);
      bucket.systolics.push(r.systolicBP);
    });

    const chartPoints = Array.from(bucketMap.values())
      .slice(-10)
      .map((b) => {
        const avg = (arr) => arr.reduce((s, n) => s + n, 0) / arr.length;
        return {
          time: b.time,
          heartRate: Math.round(avg(b.heartRates)),
          spo2: Number(avg(b.spo2s).toFixed(1)),
          temperature: Number(avg(b.temps).toFixed(1)),
          systolicBP: Math.round(avg(b.systolics))
        };
      });

    const formattedPatients = patients.map((p) => ({
      _id: p._id,
      patientId: p.patientId,
      name: p.name,
      email: p.email,
      age: p.age,
      gender: p.gender,
      bloodGroup: p.bloodGroup,
      ward: p.ward,
      condition: p.condition,
      assignedDoctor: p.assignedDoctor ? p.assignedDoctor.name : 'Unassigned',
      heartRate: p.latestVitals?.heartRate ?? 0,
      spo2: p.latestVitals?.spo2 ?? 0,
      temperature: p.latestVitals?.temperature ?? 0,
      bloodPressure: `${p.latestVitals?.systolicBP ?? 0}/${p.latestVitals?.diastolicBP ?? 0}`,
      monitoringStatus: p.monitoringStatus,
      isActivelyMonitored: p.isActivelyMonitored,
      recordedAt: p.latestVitals?.recordedAt
    }));

    const doctorCountMap = new Map();
    patients.forEach((p) => {
      if (p.assignedDoctor?._id) {
        const k = String(p.assignedDoctor._id);
        doctorCountMap.set(k, (doctorCountMap.get(k) || 0) + 1);
      }
    });

    const enrichedDoctors = doctors.map((doc) => ({
      ...(doc.toObject ? doc.toObject() : doc),
      assignedPatientsCount: doctorCountMap.get(String(doc._id)) || 0
    }));

    const recentActivities = [
      ...alerts.slice(0, 4).map((a) => ({
        id: `alert-${a._id}`,
        category: 'Alert',
        title: `${a.type} (${a.metricValue})`,
        detail: `${a.patientName} (${a.patientCode}) — ${a.acknowledged ? 'Acknowledged' : a.severity}`,
        timestamp: a.createdAt || new Date()
      })),
      ...reports.slice(0, 3).map((r) => ({
        id: `report-${r._id}`,
        category: 'Report',
        title: r.title,
        detail: `Patient: ${r.patient?.name || 'Patient'} • Report ${r.reportId}`,
        timestamp: r.createdAt || new Date()
      })),
      ...patients.slice(0, 3).map((p) => ({
        id: `vital-${p._id}`,
        category: 'Monitoring',
        title: `Latest Vitals (${p.monitoringStatus})`,
        detail: `${p.name}: ${p.latestVitals?.heartRate ?? '--'} BPM, ${p.latestVitals?.spo2 ?? '--'}% SpO2`,
        timestamp: p.latestVitals?.recordedAt || p.updatedAt || new Date()
      }))
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 8);

    return res.status(200).json({
      stats: {
        totalPatients,
        totalDoctors,
        activeMonitoring,
        criticalAlerts
      },
      vitalSummary,
      charts: {
        heartRateHistory: chartPoints.map(({ time, heartRate }) => ({ time, heartRate })),
        spo2History: chartPoints.map(({ time, spo2 }) => ({ time, spo2 })),
        temperatureHistory: chartPoints.map(({ time, temperature }) => ({ time, temperature })),
        healthTrends: chartPoints
      },
      patients: formattedPatients,
      doctors: enrichedDoctors,
      alerts,
      reports,
      recentActivities,
      settings: settingsDoc || {
        hospitalName: 'CarePulse Medical Center',
        highHeartRateThreshold: 100,
        lowHeartRateThreshold: 55,
        lowSpo2Threshold: 94,
        highTemperatureThreshold: 37.8,
        highSystolicBPThreshold: 140,
        highDiastolicBPThreshold: 90,
        autoRefreshSeconds: 30,
        emailAlertsEnabled: true
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single patient details, vitals history, and alerts
 * @route   GET /api/admin/patients/:id
 * @access  Private (Admin only)
 */
const getPatientDetails = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      'assignedDoctor',
      'name specialization department doctorId'
    );

    if (!patient) {
      return res.status(404).json({ message: 'Patient record not found.' });
    }

    const [readings, alerts] = await Promise.all([
      HealthReading.find({ patient: patient._id }).sort({ recordedAt: -1 }).limit(12),
      Alert.find({ patient: patient._id }).sort({ createdAt: -1 }).limit(10)
    ]);

    return res.status(200).json({
      patient,
      readings: readings.reverse().map((r) => ({
        _id: r._id,
        time: formatTimeLabel(r.recordedAt),
        heartRate: r.heartRate,
        spo2: r.spo2,
        temperature: r.temperature,
        bloodPressure: `${r.systolicBP}/${r.diastolicBP}`,
        systolicBP: r.systolicBP,
        diastolicBP: r.diastolicBP,
        status: r.status,
        recordedAt: r.recordedAt
      })),
      alerts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Acknowledge an active health alert
 * @route   PATCH /api/admin/alerts/:id/acknowledge
 * @access  Private (Admin only)
 */
const acknowledgeAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found.' });
    }

    alert.acknowledged = true;
    alert.acknowledgedBy = req.user._id;
    alert.acknowledgedAt = new Date();
    await alert.save();

    return res.status(200).json({
      message: 'Alert acknowledged.',
      alert
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update CarePulse monitoring threshold settings
 * @route   PUT /api/admin/settings
 * @access  Private (Admin only)
 */
const updateSettings = async (req, res, next) => {
  try {
    const allowedFields = [
      'hospitalName',
      'highHeartRateThreshold',
      'lowHeartRateThreshold',
      'lowSpo2Threshold',
      'highTemperatureThreshold',
      'highSystolicBPThreshold',
      'highDiastolicBPThreshold',
      'autoRefreshSeconds',
      'emailAlertsEnabled'
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const settings = await Setting.findOneAndUpdate(
      { key: 'global' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      message: 'Monitoring settings updated successfully.',
      settings
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getPatientDetails,
  acknowledgeAlert,
  updateSettings
};
