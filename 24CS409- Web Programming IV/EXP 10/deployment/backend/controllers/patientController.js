const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const HealthReading = require('../models/HealthReading');
const Alert = require('../models/Alert');
const Report = require('../models/Report');
const MedicalHistory = require('../models/MedicalHistory');

/**
 * Verify if requester can access a specific patient record.
 */
const canAccessPatient = async (reqUser, patientDoc) => {
  if (reqUser.role === 'admin') return true;
  if (reqUser.role === 'patient') {
    return String(patientDoc.user) === String(reqUser._id);
  }
  if (reqUser.role === 'doctor') {
    const doctorProfile = await Doctor.findOne({ user: reqUser._id });
    if (!doctorProfile) return false;
    return String(patientDoc.assignedDoctor?._id || patientDoc.assignedDoctor) === String(doctorProfile._id);
  }
  return false;
};

/**
 * @desc    List patients (Admin sees all; Doctor sees assigned patients)
 * @route   GET /api/patients
 * @access  Private (Admin, Doctor)
 */
const getPatients = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(200).json({ patients: [] });
      }
      filter = { assignedDoctor: doctor._id };
    }

    const patients = await Patient.find(filter)
      .populate('assignedDoctor', 'name specialization doctorId')
      .sort({ createdAt: -1 });

    return res.status(200).json({ patients });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single patient with readings, alerts, and medical history
 * @route   GET /api/patients/:id
 * @access  Private (Admin, Assigned Doctor, Own Patient)
 */
const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      'assignedDoctor',
      'name specialization department doctorId'
    );

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const allowed = await canAccessPatient(req.user, patient);
    if (!allowed) {
      return res.status(403).json({ message: 'Not authorized to view this patient record.' });
    }

    const [readings, alerts, reports] = await Promise.all([
      HealthReading.find({ patient: patient._id }).sort({ recordedAt: -1 }).limit(20),
      Alert.find({ patient: patient._id }).sort({ createdAt: -1 }).limit(15),
      Report.find({ patient: patient._id }).populate('doctor', 'name specialization').sort({ createdAt: -1 })
    ]);

    return res.status(200).json({
      patient,
      readings: readings.reverse(),
      alerts,
      reports
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new patient (Admin only)
 * @route   POST /api/patients
 * @access  Private (Admin)
 */
const createPatient = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password = 'Password123!',
      age,
      gender = 'Other',
      bloodGroup = 'O+',
      phone = '',
      ward = 'General Ward - Bed 01',
      condition = 'Routine Vital Monitoring',
      assignedDoctor = null,
      isActivelyMonitored = true
    } = req.body;

    if (!name || !email || age === undefined) {
      return res.status(400).json({ message: 'Name, email, and age are required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'patient',
      phone: phone.trim()
    });

    const count = await Patient.countDocuments();
    const patient = await Patient.create({
      user: user._id,
      patientId: `PT-${1001 + count + Math.floor(Math.random() * 90)}`,
      name: user.name,
      email: user.email,
      age: Number(age),
      gender,
      bloodGroup,
      phone: user.phone,
      ward,
      condition,
      assignedDoctor: assignedDoctor || null,
      isActivelyMonitored: Boolean(isActivelyMonitored)
    });

    const populated = await Patient.findById(patient._id).populate(
      'assignedDoctor',
      'name specialization doctorId'
    );

    return res.status(201).json({
      message: 'Patient created successfully.',
      patient: populated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing patient
 * @route   PUT /api/patients/:id
 * @access  Private (Admin, Assigned Doctor)
 */
const updatePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const allowed = await canAccessPatient(req.user, patient);
    if (!allowed || req.user.role === 'patient') {
      return res.status(403).json({ message: 'Not authorized to update patient record.' });
    }

    const updatableFields = [
      'name',
      'age',
      'gender',
      'bloodGroup',
      'phone',
      'ward',
      'condition',
      'monitoringStatus',
      'isActivelyMonitored'
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        patient[field] = field === 'age' ? Number(req.body[field]) : req.body[field];
      }
    });

    if (req.user.role === 'admin' && req.body.assignedDoctor !== undefined) {
      patient.assignedDoctor = req.body.assignedDoctor || null;
    }

    await patient.save();

    if (req.body.name || req.body.phone !== undefined) {
      await User.findByIdAndUpdate(patient.user, {
        ...(req.body.name ? { name: req.body.name.trim() } : {}),
        ...(req.body.phone !== undefined ? { phone: req.body.phone.trim() } : {})
      });
    }

    const updated = await Patient.findById(patient._id).populate(
      'assignedDoctor',
      'name specialization doctorId'
    );

    return res.status(200).json({
      message: 'Patient updated successfully.',
      patient: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a patient and linked clinical records (Admin only)
 * @route   DELETE /api/patients/:id
 * @access  Private (Admin)
 */
const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    await Promise.all([
      HealthReading.deleteMany({ patient: patient._id }),
      Alert.deleteMany({ patient: patient._id }),
      Report.deleteMany({ patient: patient._id }),
      MedicalHistory.deleteMany({ patient: patient._id }),
      User.findByIdAndDelete(patient.user),
      Patient.findByIdAndDelete(patient._id)
    ]);

    return res.status(200).json({ message: 'Patient deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a medical history entry to a patient
 * @route   POST /api/patients/:id/medical-history
 * @access  Private (Admin, Assigned Doctor)
 */
const addMedicalHistory = async (req, res, next) => {
  try {
    const { condition, diagnosedYear = '', notes = '', status = 'Active' } = req.body;
    if (!condition || !condition.trim()) {
      return res.status(400).json({ message: 'Medical condition name is required.' });
    }

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }

    const allowed = await canAccessPatient(req.user, patient);
    if (!allowed || req.user.role === 'patient') {
      return res.status(403).json({ message: 'Not authorized to modify medical history.' });
    }

    const entry = {
      condition: condition.trim(),
      diagnosedYear: String(diagnosedYear).trim(),
      notes: notes.trim()
    };

    patient.medicalHistory.unshift(entry);
    await patient.save();

    const historyRecord = await MedicalHistory.create({
      patient: patient._id,
      doctor: patient.assignedDoctor || null,
      ...entry,
      status,
      recordedBy: req.user._id
    });

    return res.status(201).json({
      message: 'Medical history entry added.',
      medicalHistory: patient.medicalHistory,
      record: historyRecord
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  addMedicalHistory,
  canAccessPatient
};
