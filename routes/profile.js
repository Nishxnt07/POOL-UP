const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { requireAuth, loadUser } = require('../middleware/auth');

// All routes require authentication
router.use(requireAuth);
router.use(loadUser);

router.get('/', profileController.getProfile);
router.post('/', profileController.updateProfile);
router.post('/password', profileController.changePassword);

module.exports = router;






