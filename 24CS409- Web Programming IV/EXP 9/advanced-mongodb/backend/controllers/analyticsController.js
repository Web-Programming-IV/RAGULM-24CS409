const mongoose = require('mongoose');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const HealthReading = require('../models/HealthReading');
const Alert = require('../models/Alert');
const {
  buildWardVitalAnalyticsPipeline,
  buildAlertSeverityBreakdownPipeline,
  buildPatientQueryPipeline,
  buildReadingSummaryPipeline
} = require('../utils/aggregationQueries');
const { canAccessPatient } = require('./patientController');

/**
 * @desc    Ward-level vital aggregations & alert breakdown using MongoDB pipelines
 * @route   GET /api/analytics/wards
 * @access  Private (Admin, Doctor)
 */
const getWardAndAlertAnalytics = async (req, res, next) => {
  try {
    const [wardAnalytics, alertBreakdown] = await Promise.all([
      Patient.aggregate(buildWardVitalAnalyticsPipeline()),
      Alert.aggregate(buildAlertSeverityBreakdownPipeline())
    ]);

    return res.status(200).json({
      wardAnalytics,
      alertBreakdown
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Paginated, searchable, filtered, sorted patient list via $facet & $lookup
 * @route   GET /api/analytics/patients
 * @access  Private (Admin, Doctor)
 */
const queryPatientsAdvanced = async (req, res, next) => {
  try {
    let assignedDoctorId = null;
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(200).json({
          patients: [],
          pagination: { page: 1, limit: 5, total: 0, totalPages: 0 }
        });
      }
      assignedDoctorId = doctor._id;
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 5));

    const pipeline = buildPatientQueryPipeline({
      search: req.query.search,
      status: req.query.status,
      ward: req.query.ward,
      sortBy: req.query.sortBy,
      sortOrder: req.query.sortOrder,
      page,
      limit,
      assignedDoctorId
    });

    const [result] = await Patient.aggregate(pipeline);
    const patients = result?.data || [];
    const total = result?.totalCount?.[0]?.count || 0;

    return res.status(200).json({
      patients,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Min/Max/Avg vital summary for a patient with optional date range
 * @route   GET /api/analytics/readings/:patientId/summary
 * @access  Private (Admin, Assigned Doctor, Own Patient)
 */
const getPatientReadingSummary = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const allowed = await canAccessPatient(req.user, patient);
    if (!allowed) {
      return res.status(403).json({ message: 'Not authorized to access this patient summary.' });
    }

    const objectId = mongoose.Types.ObjectId.isValid(patient._id)
      ? new mongoose.Types.ObjectId(patient._id)
      : patient._id;

    const pipeline = buildReadingSummaryPipeline(
      objectId,
      req.query.startDate,
      req.query.endDate
    );

    const [summary] = await HealthReading.aggregate(pipeline);

    return res.status(200).json({
      patientId: patient.patientId,
      patientName: patient.name,
      summary: summary || {
        totalReadings: 0,
        avgHeartRate: 0,
        minHeartRate: 0,
        maxHeartRate: 0,
        avgSpo2: 0,
        minSpo2: 0,
        avgTemperature: 0,
        maxTemperature: 0,
        avgSystolicBP: 0,
        avgDiastolicBP: 0
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWardAndAlertAnalytics,
  queryPatientsAdvanced,
  getPatientReadingSummary
};
