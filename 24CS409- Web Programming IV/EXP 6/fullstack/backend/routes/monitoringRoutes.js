const express = require('express');
const {
  getPatientReadings,
  recordHealthReading,
  getRoleAlerts,
  acknowledgeRoleAlert,
  getRoleReports,
  createReport
} = require('../controllers/monitoringController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/readings/:patientId', getPatientReadings);
router.post('/readings', authorizeRoles('admin', 'doctor'), recordHealthReading);

router.get('/alerts', getRoleAlerts);
router.patch('/alerts/:id/acknowledge', authorizeRoles('admin', 'doctor'), acknowledgeRoleAlert);

router.get('/reports', getRoleReports);
router.post('/reports', authorizeRoles('admin', 'doctor'), createReport);

module.exports = router;
