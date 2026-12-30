const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

/**
 * @desc    List all doctors
 * @route   GET /api/doctors
 * @access  Private (Admin, Doctor)
 */
const getDoctors = async (req, res, next) => {
  try {
    const [doctors, patients] = await Promise.all([
      Doctor.find().sort({ createdAt: -1 }),
      Patient.find().select('assignedDoctor')
    ]);

    const countMap = new Map();
    patients.forEach((p) => {
      if (p.assignedDoctor) {
        const key = String(p.assignedDoctor);
        countMap.set(key, (countMap.get(key) || 0) + 1);
      }
    });

    const enrichedDoctors = doctors.map((doc) => ({
      ...(doc.toObject ? doc.toObject() : doc),
      assignedPatientsCount: countMap.get(String(doc._id)) || 0
    }));

    return res.status(200).json({ doctors: enrichedDoctors });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new doctor (Admin only)
 * @route   POST /api/doctors
 * @access  Private (Admin)
 */
const createDoctor = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password = 'Password123!',
      phone = '',
      specialization = 'General Medicine',
      department = 'Internal Medicine',
      experienceYears = 1,
      status = 'On Duty'
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Doctor name and email are required.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: 'doctor',
      phone: phone.trim()
    });

    const count = await Doctor.countDocuments();
    const doctor = await Doctor.create({
      user: user._id,
      doctorId: `DOC-${1001 + count + Math.floor(Math.random() * 90)}`,
      name: user.name,
      email: user.email,
      phone: user.phone,
      specialization,
      department,
      experienceYears: Number(experienceYears) || 0,
      status
    });

    return res.status(201).json({
      message: 'Doctor created successfully.',
      doctor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a doctor record (Admin only)
 * @route   PUT /api/doctors/:id
 * @access  Private (Admin)
 */
const updateDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    const fields = ['name', 'phone', 'specialization', 'department', 'experienceYears', 'status'];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        doctor[field] =
          field === 'experienceYears' ? Number(req.body[field]) : req.body[field];
      }
    });

    await doctor.save();

    if (req.body.name || req.body.phone !== undefined) {
      await User.findByIdAndUpdate(doctor.user, {
        ...(req.body.name ? { name: req.body.name.trim() } : {}),
        ...(req.body.phone !== undefined ? { phone: req.body.phone.trim() } : {})
      });
    }

    return res.status(200).json({
      message: 'Doctor updated successfully.',
      doctor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a doctor and unassign their patients (Admin only)
 * @route   DELETE /api/doctors/:id
 * @access  Private (Admin)
 */
const deleteDoctor = async (req, res, next) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    await Promise.all([
      Patient.updateMany({ assignedDoctor: doctor._id }, { $set: { assignedDoctor: null } }),
      User.findByIdAndDelete(doctor.user),
      Doctor.findByIdAndDelete(doctor._id)
    ]);

    return res.status(200).json({ message: 'Doctor deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor
};
