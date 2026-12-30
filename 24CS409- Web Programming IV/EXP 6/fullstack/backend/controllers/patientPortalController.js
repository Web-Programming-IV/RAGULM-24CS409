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
 * @desc    Get personal Patient Dashboard data (vitals, reading history, medical history, alerts, reports)
 * @route   GET /api/patient/dashboard
 * @access  Private (Patient)
 */
const getPatientDashboard = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ user: req.user._id }).populate(
      'assignedDoctor',
      'name specialization department doctorId phone email'
    );

    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found.' });
    }

    const [readings, alerts, reports] = await Promise.all([
      HealthReading.find({ patient: patient._id }).sort({ recordedAt: -1 }).limit(15),
      Alert.find({ patient: patient._id }).sort({ createdAt: -1 }).limit(15),
      Report.find({ patient: patient._id })
        .populate('doctor', 'name specialization')
        .sort({ createdAt: -1 })
    ]);

    const chronological = [...readings].reverse().map((r) => ({
      _id: r._id,
      time: formatTimeLabel(r.recordedAt),
      recordedAt: r.recordedAt,
      heartRate: r.heartRate,
      spo2: r.spo2,
      temperature: r.temperature,
      systolicBP: r.systolicBP,
      diastolicBP: r.diastolicBP,
      bloodPressure: `${r.systolicBP}/${r.diastolicBP}`,
      status: r.status
    }));

    return res.status(200).json({
      patient,
      readings: chronological,
      charts: {
        heartRateHistory: chronological.map(({ time, heartRate }) => ({ time, heartRate })),
        spo2History: chronological.map(({ time, spo2 }) => ({ time, spo2 })),
        temperatureHistory: chronological.map(({ time, temperature }) => ({ time, temperature })),
        healthTrends: chronological
      },
      alerts,
      reports
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPatientDashboard };
