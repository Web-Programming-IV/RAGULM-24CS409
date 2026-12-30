const express = require('express');
const {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor
} = require('../controllers/doctorController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'doctor'), getDoctors);
router.post('/', authorizeRoles('admin'), createDoctor);
router.put('/:id', authorizeRoles('admin'), updateDoctor);
router.delete('/:id', authorizeRoles('admin'), deleteDoctor);

module.exports = router;
