const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { requireAuth, loadUser } = require('../middleware/auth');

// All routes require authentication
router.use(requireAuth);
router.use(loadUser);

router.get('/driver', dashboardController.driverDashboard);
router.get('/rider', dashboardController.riderDashboard);

module.exports = router;






