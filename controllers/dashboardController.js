const Ride = require('../models/Ride');
const Booking = require('../models/Booking');
const User = require('../models/User');
const { getMonthlyCO2Saved } = require('../utils/greenBadge');
const { getReliabilityLabel } = require('../utils/reliabilityScore');

// GET /dashboard/driver - Driver dashboard
exports.driverDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (user.role !== 'driver' && user.role !== 'both') {
      req.flash('error', 'Driver dashboard is only for drivers');
      return res.redirect('/');
    }
    
    // Get user's rides
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const upcomingRides = await Ride.find({
      driver: req.user._id,
      date: { $gte: today }
    })
    .populate({
      path: 'bookings',
      match: { status: { $in: ['pending', 'confirmed'] } },
      populate: { path: 'rider', select: 'name phone reliabilityScore' }
    })
    .sort({ date: 1, time: 1 });
    
    // Get past rides
    const pastRides = await Ride.find({
      driver: req.user._id,
      date: { $lt: today }
    })
    .sort({ date: -1 })
    .limit(10);
    
    // Get pending bookings for driver's rides
    const pendingBookings = await Booking.find({
      status: 'pending'
    })
    .populate({
      path: 'ride',
      match: { driver: req.user._id },
      populate: { path: 'driver', select: 'name' }
    })
    .populate('rider', 'name phone reliabilityScore');
    
    const validPendingBookings = pendingBookings.filter(b => b.ride !== null);
    
    // Statistics
    const totalRides = await Ride.countDocuments({ driver: req.user._id });
    const completedRides = await Ride.countDocuments({
      driver: req.user._id,
      date: { $lt: today }
    });
    
    // CO2 saved
    const co2Saved = await getMonthlyCO2Saved(req.user._id);
    
    // Reliability label
    const reliabilityLabel = getReliabilityLabel(user.reliabilityScore);
    
    res.render('dashboard/driver', {
      title: 'Driver Dashboard - PoolUp',
      user,
      upcomingRides,
      pastRides,
      pendingBookings: validPendingBookings,
      stats: {
        totalRides,
        completedRides,
        reliabilityScore: user.reliabilityScore,
        reliabilityLabel,
        greenBadge: user.greenBadgeLevel,
        co2Saved
      }
    });
  } catch (error) {
    console.error('Driver dashboard error:', error);
    req.flash('error', 'Error loading driver dashboard');
    res.redirect('/');
  }
};

// GET /dashboard/rider - Rider dashboard
exports.riderDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get upcoming bookings
    const upcomingBookings = await Booking.find({
      rider: req.user._id,
      status: { $in: ['pending', 'confirmed'] }
    })
    .populate({
      path: 'ride',
      populate: { path: 'driver', select: 'name phone reliabilityScore greenBadgeLevel vehicleDetails' }
    })
    .sort({ createdAt: -1 });
    
    // Filter for future rides only
    const futureBookings = upcomingBookings.filter(booking => {
      const rideDate = new Date(booking.ride.date);
      return rideDate >= today;
    });
    
    // Get past bookings
    const pastBookings = await Booking.find({
      rider: req.user._id,
      status: { $in: ['completed', 'cancelled'] }
    })
    .populate({
      path: 'ride',
      populate: { path: 'driver', select: 'name' }
    })
    .sort({ createdAt: -1 })
    .limit(10);
    
    // Statistics
    const totalBookings = await Booking.countDocuments({ rider: req.user._id });
    const completedBookings = await Booking.countDocuments({
      rider: req.user._id,
      status: 'completed'
    });
    
    // CO2 saved
    const co2Saved = await getMonthlyCO2Saved(req.user._id);
    
    // Reliability label
    const reliabilityLabel = getReliabilityLabel(user.reliabilityScore);
    
    res.render('dashboard/rider', {
      title: 'Rider Dashboard - PoolUp',
      user,
      upcomingBookings: futureBookings,
      pastBookings,
      stats: {
        totalBookings,
        completedBookings,
        reliabilityScore: user.reliabilityScore,
        reliabilityLabel,
        greenBadge: user.greenBadgeLevel,
        co2Saved
      }
    });
  } catch (error) {
    console.error('Rider dashboard error:', error);
    req.flash('error', 'Error loading rider dashboard');
    res.redirect('/');
  }
};






