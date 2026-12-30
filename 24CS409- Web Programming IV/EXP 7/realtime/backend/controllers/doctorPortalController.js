const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const HealthReading = require('../models/HealthReading');
const Alert = require('../models/Alert');
const Report = require('../models/Report');

const formatTimeLabel = (dateValue) =>
  new Date(dateValue).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

/**
 * @desc    Get Doctor Dashboard data (assigned patients, vitals charts, alerts, reports)
 * @route   GET /api/doctor/dashboard
 * @access  Private (Doctor)
 */
const getDoctorDashboard = async (req, res, next) => {
  try {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor profile not found.' });
    }

    const patients = await Patient.find({ assignedDoctor: doctor._id })
      .populate('assignedDoctor', 'name specialization doctorId')
      .sort({ createdAt: -1 });

    const patientIds = patients.map((p) => p._id);

    const [readings, alerts, reports] = await Promise.all([
      HealthReading.find({ patient: { $in: patientIds } })
        .sort({ recordedAt: 1 })
        .limit(60),
      Alert.find({ patient: { $in: patientIds } })
        .sort({ acknowledged: 1, createdAt: -1 })
        .limit(25),
      Report.find({
        $or: [{ doctor: doctor._id }, { patient: { $in: patientIds } }]
      })
        .populate('patient', 'name patientId')
        .populate('doctor', 'name specialization')
        .sort({ createdAt: -1 })
        .limit(20)
    ]);

    const criticalCount = alerts.filter((a) => !a.acknowledged && a.severity === 'Critical').length;
    const activeAlertsCount = alerts.filter((a) => !a.acknowledged).length;

    const bucketMap = new Map();
    readings.forEach((r) => {
      const label = formatTimeLabel(r.recordedAt);
      if (!bucketMap.has(label)) {
        bucketMap.set(label, { time: label, heartRates: [], spo2s: [], temps: [], systolics: [] });
      }
      const b = bucketMap.get(label);
      b.heartRates.push(r.heartRate);
      b.spo2s.push(r.spo2);
      b.temps.push(r.temperature);
      b.systolics.push(r.systolicBP);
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

    return res.status(200).json({
      doctor,
      stats: {
        assignedPatients: patients.length,
        activeMonitoring: patients.filter((p) => p.isActivelyMonitored).length,
        activeAlerts: activeAlertsCount,
        criticalAlerts: criticalCount,
        reportsCount: reports.length
      },
      charts: {
        heartRateHistory: chartPoints.map(({ time, heartRate }) => ({ time, heartRate })),
        spo2History: chartPoints.map(({ time, spo2 }) => ({ time, spo2 })),
        temperatureHistory: chartPoints.map(({ time, temperature }) => ({ time, temperature })),
        healthTrends: chartPoints
      },
      patients,
      alerts,
      reports
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctorDashboard };
