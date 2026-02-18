const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { requireAuth, loadUser } = require('../middleware/auth');

// All routes require authentication
router.use(requireAuth);
router.use(loadUser);

router.get('/my', bookingController.myBookings);
router.get('/:id', bookingController.bookingDetails);
router.post('/:id/cancel', bookingController.cancelBooking);
router.post('/:id/confirm', bookingController.confirmBooking);

module.exports = router;






