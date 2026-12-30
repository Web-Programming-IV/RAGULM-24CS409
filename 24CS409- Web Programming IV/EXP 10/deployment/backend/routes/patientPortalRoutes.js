const express = require('express');
const { getPatientDashboard } = require('../controllers/patientPortalController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('patient'));

router.get('/dashboard', getPatientDashboard);

module.exports = router;
