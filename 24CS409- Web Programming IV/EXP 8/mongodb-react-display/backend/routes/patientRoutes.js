const express = require('express');
const {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  addMedicalHistory
} = require('../controllers/patientController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'doctor'), getPatients);
router.post('/', authorizeRoles('admin'), createPatient);
router.get('/:id', getPatientById);
router.put('/:id', authorizeRoles('admin', 'doctor'), updatePatient);
router.delete('/:id', authorizeRoles('admin'), deletePatient);
router.post('/:id/medical-history', authorizeRoles('admin', 'doctor'), addMedicalHistory);

module.exports = router;
