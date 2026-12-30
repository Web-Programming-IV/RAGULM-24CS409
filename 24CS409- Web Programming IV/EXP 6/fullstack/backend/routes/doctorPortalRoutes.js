const express = require('express');
const { getDoctorDashboard } = require('../controllers/doctorPortalController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('doctor'));

router.get('/dashboard', getDoctorDashboard);

module.exports = router;
