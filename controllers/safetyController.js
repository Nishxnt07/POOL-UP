const SafetyEvent = require('../models/SafetyEvent');
const Booking = require('../models/Booking');
const User = require('../models/User');

// POST /safety/sos - Trigger SOS
exports.triggerSOS = async (req, res) => {
  try {
    const { bookingId, description } = req.body;
    
    let booking = null;
    if (bookingId) {
      booking = await Booking.findById(bookingId).populate('ride');
    }
    
    // Create safety event
    const safetyEvent = new SafetyEvent({
      booking: bookingId || null,
      user: req.user._id,
      type: 'sos-triggered',
      description: description || 'SOS triggered by user',
      severity: 'high',
      guardianNotified: true, // Demo: auto-notify
      authoritiesNotified: true // Demo: auto-notify
    });
    
    await safetyEvent.save();
    
    req.flash('success', 'SOS triggered! Guardian and local authorities have been notified (demo).');
    res.redirect(bookingId ? `/bookings/${bookingId}` : '/bookings/my');
  } catch (error) {
    console.error('SOS error:', error);
    req.flash('error', 'Error triggering SOS');
    res.redirect('/bookings/my');
  }
};

// POST /safety/anomaly - Report route anomaly
exports.reportAnomaly = async (req, res) => {
  try {
    const { bookingId, description } = req.body;
    
    if (!bookingId) {
      req.flash('error', 'Booking ID required');
      return res.redirect('/bookings/my');
    }
    
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      req.flash('error', 'Booking not found');
      return res.redirect('/bookings/my');
    }
    
    // Create safety event
    const safetyEvent = new SafetyEvent({
      booking: bookingId,
      user: req.user._id,
      type: 'route-anomaly',
      description: description || 'Route anomaly detected - driver appears to be off-route',
      severity: 'medium'
    });
    
    await safetyEvent.save();
    
    req.flash('success', 'Route anomaly reported. Safety team has been notified.');
    res.redirect(`/bookings/${bookingId}`);
  } catch (error) {
    console.error('Anomaly report error:', error);
    req.flash('error', 'Error reporting anomaly');
    res.redirect('/bookings/my');
  }
};

// GET /admin/safety - Safety dashboard
exports.safetyDashboard = async (req, res) => {
  try {
    // For demo, allow any logged-in user to view (in production, restrict to admin)
    const { severity, type } = req.query;
    
    const query = {};
    if (severity) query.severity = severity;
    if (type) query.type = type;
    
    const events = await SafetyEvent.find(query)
      .populate('user', 'name email phone')
      .populate({
        path: 'booking',
        populate: { path: 'ride', select: 'origin destination date time' }
      })
      .sort({ createdAt: -1 })
      .limit(100);
    
    // Statistics
    const stats = {
      total: await SafetyEvent.countDocuments(),
      sos: await SafetyEvent.countDocuments({ type: 'sos-triggered' }),
      anomalies: await SafetyEvent.countDocuments({ type: 'route-anomaly' }),
      high: await SafetyEvent.countDocuments({ severity: 'high' }),
      medium: await SafetyEvent.countDocuments({ severity: 'medium' }),
      low: await SafetyEvent.countDocuments({ severity: 'low' })
    };
    
    res.render('admin/safety', {
      title: 'Safety Dashboard - PoolUp',
      events,
      stats,
      filters: { severity, type },
      user: req.user
    });
  } catch (error) {
    console.error('Safety dashboard error:', error);
    req.flash('error', 'Error loading safety dashboard');
    res.render('admin/safety', {
      title: 'Safety Dashboard - PoolUp',
      events: [],
      stats: {},
      filters: {},
      user: req.user
    });
  }
};






