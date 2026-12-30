const express = require('express');
const {
  getAdminDashboard,
  getPatientDetails,
  acknowledgeAlert,
  updateSettings
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/patients/:id', getPatientDetails);
router.patch('/alerts/:id/acknowledge', acknowledgeAlert);
router.put('/settings', updateSettings);

module.exports = router;
