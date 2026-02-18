const express = require('express');
const router = express.Router();
const rideController = require('../controllers/rideController');
const { requireAuth, loadUser } = require('../middleware/auth');

// All routes require authentication except search
router.get('/search', rideController.searchRides);

router.get('/new', requireAuth, loadUser, rideController.newRide);
router.post('/', requireAuth, loadUser, rideController.createRide);

router.get('/:id', loadUser, rideController.rideDetails);

router.get('/:id/edit', requireAuth, loadUser, rideController.editRide);
router.post('/:id/update', requireAuth, loadUser, rideController.updateRide);

router.post('/:id/cancel', requireAuth, loadUser, rideController.cancelRide);

module.exports = router;

