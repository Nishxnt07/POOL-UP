const Booking = require('../models/Booking');
const Ride = require('../models/Ride');
const User = require('../models/User');
const { calculateFare } = require('../utils/fareCalculation');
const { updateReliabilityScore } = require('../utils/reliabilityScore');

// POST /rides/:id/book - Create booking
exports.createBooking = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id).populate('driver');
    
    if (!ride) {
      req.flash('error', 'Ride not found');
      return res.redirect('/rides/search');
    }
    
    if (ride.driver._id.toString() === req.user._id.toString()) {
      req.flash('error', 'You cannot book your own ride');
      return res.redirect(`/rides/${ride._id}`);
    }
    
    const { seatsBooked, message } = req.body;
    const seats = parseInt(seatsBooked) || 1;
    
    // Check available seats
    const existingBookings = await Booking.find({
      ride: ride._id,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    const bookedSeats = existingBookings.reduce((sum, b) => sum + b.seatsBooked, 0);
    const availableSeats = ride.availableSeats - bookedSeats;
    
    if (seats > availableSeats) {
      req.flash('error', `Only ${availableSeats} seat(s) available`);
      return res.redirect(`/rides/${ride._id}`);
    }
    
    // Check if user already booked
    const existingBooking = await Booking.findOne({
      ride: ride._id,
      rider: req.user._id,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    if (existingBooking) {
      req.flash('error', 'You already have a booking for this ride');
      return res.redirect(`/rides/${ride._id}`);
    }
    
    // Calculate total fare
    const totalFare = ride.finalFarePerSeat * seats;
    
    // Get driver reliability snapshot
    const driver = await User.findById(ride.driver._id);
    
    // Create booking
    const booking = new Booking({
      ride: ride._id,
      rider: req.user._id,
      seatsBooked: seats,
      totalFare,
      reliabilitySnapshot: driver.reliabilityScore,
      message: message || '',
      status: 'pending'
    });
    
    await booking.save();
    
    req.flash('success', 'Booking created successfully! Waiting for driver confirmation.');
    res.redirect(`/bookings/${booking._id}`);
  } catch (error) {
    console.error('Create booking error:', error);
    req.flash('error', 'Error creating booking');
    res.redirect(`/rides/${req.params.id}`);
  }
};

// GET /bookings/my - My bookings
exports.myBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ rider: req.user._id })
      .populate({
        path: 'ride',
        populate: { path: 'driver', select: 'name phone reliabilityScore greenBadgeLevel vehicleDetails' }
      })
      .sort({ createdAt: -1 });
    
    res.render('bookings/my', {
      title: 'My Bookings - PoolUp',
      bookings,
      user: req.user
    });
  } catch (error) {
    console.error('My bookings error:', error);
    req.flash('error', 'Error loading bookings');
    res.render('bookings/my', {
      title: 'My Bookings - PoolUp',
      bookings: [],
      user: req.user
    });
  }
};

// GET /bookings/:id - Booking details
exports.bookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({
        path: 'ride',
        populate: { path: 'driver', select: 'name phone reliabilityScore greenBadgeLevel vehicleDetails' }
      })
      .populate('rider', 'name phone');
    
    if (!booking) {
      req.flash('error', 'Booking not found');
      return res.redirect('/bookings/my');
    }
    
    // Check if user has access
    const isRider = booking.rider._id.toString() === req.user._id.toString();
    const isDriver = booking.ride.driver._id.toString() === req.user._id.toString();
    
    if (!isRider && !isDriver) {
      req.flash('error', 'Access denied');
      return res.redirect('/');
    }
    
    // Check if ride is in the future (for SOS/anomaly buttons)
    const now = new Date();
    const rideDateTime = new Date(`${booking.ride.date.toISOString().split('T')[0]}T${booking.ride.time}`);
    const isActive = rideDateTime > now && booking.status === 'confirmed';
    
    res.render('bookings/details', {
      title: 'Booking Details - PoolUp',
      booking,
      isRider,
      isDriver,
      isActive,
      user: req.user
    });
  } catch (error) {
    console.error('Booking details error:', error);
    req.flash('error', 'Error loading booking');
    res.redirect('/bookings/my');
  }
};

// POST /bookings/:id/cancel - Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('ride')
      .populate('rider');
    
    if (!booking) {
      req.flash('error', 'Booking not found');
      return res.redirect('/bookings/my');
    }
    
    // Check if user can cancel
    const isRider = booking.rider._id.toString() === req.user._id.toString();
    const isDriver = booking.ride.driver.toString() === req.user._id.toString();
    
    if (!isRider && !isDriver) {
      req.flash('error', 'Access denied');
      return res.redirect('/');
    }
    
    if (booking.status === 'cancelled' || booking.status === 'completed') {
      req.flash('error', 'Booking cannot be cancelled');
      return res.redirect(`/bookings/${booking._id}`);
    }
    
    // Update reliability score for rider if last minute cancellation
    if (isRider) {
      const rideDateTime = new Date(`${booking.ride.date.toISOString().split('T')[0]}T${booking.ride.time}`);
      const { isLastMinuteCancellation } = require('../utils/reliabilityScore');
      const isLastMinute = isLastMinuteCancellation(rideDateTime);
      
      await updateReliabilityScore(req.user._id, 'cancel', isLastMinute);
    }
    
    // Update booking
    booking.status = 'cancelled';
    await booking.save();
    
    req.flash('success', 'Booking cancelled successfully');
    res.redirect('/bookings/my');
  } catch (error) {
    console.error('Cancel booking error:', error);
    req.flash('error', 'Error cancelling booking');
    res.redirect(`/bookings/${req.params.id}`);
  }
};

// POST /bookings/:id/confirm - Driver confirms booking
exports.confirmBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('ride');
    
    if (!booking) {
      req.flash('error', 'Booking not found');
      return res.redirect('/dashboard/driver');
    }
    
    if (booking.ride.driver.toString() !== req.user._id.toString()) {
      req.flash('error', 'Only the driver can confirm bookings');
      return res.redirect('/dashboard/driver');
    }
    
    booking.status = 'confirmed';
    await booking.save();
    
    req.flash('success', 'Booking confirmed!');
    res.redirect('/dashboard/driver');
  } catch (error) {
    console.error('Confirm booking error:', error);
    req.flash('error', 'Error confirming booking');
    res.redirect('/dashboard/driver');
  }
};






