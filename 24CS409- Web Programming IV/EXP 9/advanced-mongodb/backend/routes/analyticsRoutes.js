const express = require('express');
const {
  getWardAndAlertAnalytics,
  queryPatientsAdvanced,
  getPatientReadingSummary
} = require('../controllers/analyticsController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/wards', authorizeRoles('admin', 'doctor'), getWardAndAlertAnalytics);
router.get('/patients', authorizeRoles('admin', 'doctor'), queryPatientsAdvanced);
router.get('/readings/:patientId/summary', getPatientReadingSummary);

module.exports = router;
