const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const HealthReading = require('../models/HealthReading');
const Alert = require('../models/Alert');
const Report = require('../models/Report');
const { evaluateVitalsAgainstThresholds } = require('../utils/vitalThresholds');
const { canAccessPatient } = require('./patientController');

/**
 * @desc    Get reading history for a patient
 * @route   GET /api/monitoring/readings/:patientId
 * @access  Private (Admin, Assigned Doctor, Own Patient)
 */
const getPatientReadings = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const allowed = await canAccessPatient(req.user, patient);
    if (!allowed) {
      return res.status(403).json({ message: 'Not authorized to view these health readings.' });
    }

    const readings = await HealthReading.find({ patient: patient._id })
      .sort({ recordedAt: -1 })
      .limit(30);

    return res.status(200).json({ readings: readings.reverse() });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Record a manually entered clinical health reading & evaluate threshold alerts
 * @route   POST /api/monitoring/readings
 * @access  Private (Admin, Doctor)
 */
const recordHealthReading = async (req, res, next) => {
  try {
    const { patientId, heartRate, spo2, temperature, systolicBP, diastolicBP } = req.body;

    if (
      !patientId ||
      heartRate === undefined ||
      spo2 === undefined ||
      temperature === undefined ||
      systolicBP === undefined ||
      diastolicBP === undefined
    ) {
      return res.status(400).json({
        message: 'Patient ID and all vital measurements (Heart Rate, SpO2, Temperature, Systolic & Diastolic BP) are required.'
      });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const allowed = await canAccessPatient(req.user, patient);
    if (!allowed || req.user.role === 'patient') {
      return res.status(403).json({ message: 'Not authorized to record readings for this patient.' });
    }

    const numericVitals = {
      heartRate: Number(heartRate),
      spo2: Number(spo2),
      temperature: Number(temperature),
      systolicBP: Number(systolicBP),
      diastolicBP: Number(diastolicBP)
    };

    const { status, alertsToCreate } = await evaluateVitalsAgainstThresholds(numericVitals);

    const reading = await HealthReading.create({
      patient: patient._id,
      ...numericVitals,
      status,
      recordedBy: req.user._id,
      recordedAt: new Date()
    });

    patient.latestVitals = {
      ...numericVitals,
      recordedAt: reading.recordedAt
    };
    patient.monitoringStatus = status;
    await patient.save();

    let createdAlerts = [];
    if (alertsToCreate.length > 0) {
      createdAlerts = await Alert.insertMany(
        alertsToCreate.map((al) => ({
          patient: patient._id,
          patientName: patient.name,
          patientCode: patient.patientId,
          ...al,
          acknowledged: false
        }))
      );
    }

    return res.status(201).json({
      message:
        createdAlerts.length > 0
          ? `Reading recorded (${status}). ${createdAlerts.length} abnormal reading alert(s) generated.`
          : 'Reading recorded. All vitals are within normal thresholds.',
      reading,
      patientStatus: status,
      generatedAlerts: createdAlerts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get alerts scoped by role (Admin: all, Doctor: assigned patients, Patient: own)
 * @route   GET /api/monitoring/alerts
 * @access  Private
 */
const getRoleAlerts = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      filter = patient ? { patient: patient._id } : { _id: null };
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      const assignedPatients = doctor
        ? await Patient.find({ assignedDoctor: doctor._id }).select('_id')
        : [];
      filter = { patient: { $in: assignedPatients.map((p) => p._id) } };
    }

    const alerts = await Alert.find(filter).sort({ acknowledged: 1, createdAt: -1 }).limit(50);
    return res.status(200).json({ alerts });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Acknowledge an alert (Admin or assigned Doctor)
 * @route   PATCH /api/monitoring/alerts/:id/acknowledge
 * @access  Private (Admin, Doctor)
 */
const acknowledgeRoleAlert = async (req, res, next) => {
  try {
    const alert = await Alert.findById(req.params.id);
    if (!alert) {
      return res.status(404).json({ message: 'Alert not found.' });
    }

    if (req.user.role === 'doctor') {
      const patient = await Patient.findById(alert.patient);
      const allowed = patient ? await canAccessPatient(req.user, patient) : false;
      if (!allowed) {
        return res.status(403).json({ message: 'Not authorized to acknowledge this alert.' });
      }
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
 * @desc    Get clinical reports scoped by role
 * @route   GET /api/monitoring/reports
 * @access  Private
 */
const getRoleReports = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      filter = patient ? { patient: patient._id } : { _id: null };
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      const assignedPatients = doctor
        ? await Patient.find({ assignedDoctor: doctor._id }).select('_id')
        : [];
      filter = {
        $or: [
          { doctor: doctor?._id },
          { patient: { $in: assignedPatients.map((p) => p._id) } }
        ]
      };
    }

    if (req.query.patientId) {
      filter.patient = req.query.patientId;
    }

    if (req.query.startDate || req.query.endDate) {
      filter.createdAt = {};
      if (req.query.startDate) {
        filter.createdAt.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        const end = new Date(req.query.endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    const reports = await Report.find(filter)
      .populate('patient', 'name patientId age gender')
      .populate('doctor', 'name specialization')
      .sort({ createdAt: -1 });

    return res.status(200).json({ reports });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a clinical monitoring report (Admin or Doctor)
 * @route   POST /api/monitoring/reports
 * @access  Private (Admin, Doctor)
 */
const createReport = async (req, res, next) => {
  try {
    const { patientId, title, summary, recommendations = '' } = req.body;
    if (!patientId || !title || !summary) {
      return res.status(400).json({ message: 'Patient, report title, and clinical summary are required.' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const allowed = await canAccessPatient(req.user, patient);
    if (!allowed || req.user.role === 'patient') {
      return res.status(403).json({ message: 'Not authorized to generate a report for this patient.' });
    }

    let doctorId = patient.assignedDoctor;
    if (req.user.role === 'doctor') {
      const doc = await Doctor.findOne({ user: req.user._id });
      if (doc) doctorId = doc._id;
    }

    const reportCount = await Report.countDocuments();
    const report = await Report.create({
      reportId: `RPT-${new Date().getFullYear()}-${String(reportCount + 1).padStart(2, '0')}-${Math.floor(10 + Math.random() * 89)}`,
      patient: patient._id,
      doctor: doctorId || null,
      title: title.trim(),
      summary: summary.trim(),
      recommendations: recommendations.trim(),
      vitalsSnapshot: {
        heartRate: patient.latestVitals?.heartRate,
        spo2: patient.latestVitals?.spo2,
        temperature: patient.latestVitals?.temperature,
        bloodPressure: `${patient.latestVitals?.systolicBP || 120}/${patient.latestVitals?.diastolicBP || 80} mmHg`
      },
      generatedBy: req.user._id
    });

    const populated = await Report.findById(report._id)
      .populate('patient', 'name patientId age gender')
      .populate('doctor', 'name specialization');

    return res.status(201).json({
      message: 'Clinical report generated successfully.',
      report: populated
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPatientReadings,
  recordHealthReading,
  getRoleAlerts,
  acknowledgeRoleAlert,
  getRoleReports,
  createReport
};
