const express = require('express');
const router = express.Router();
const safetyController = require('../controllers/safetyController');
const { requireAuth, loadUser } = require('../middleware/auth');

// All routes require authentication
router.use(requireAuth);
router.use(loadUser);

router.get('/safety', safetyController.safetyDashboard);

module.exports = router;






