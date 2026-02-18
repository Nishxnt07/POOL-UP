// Middleware to check if user is authenticated
const requireAuth = (req, res, next) => {
  if (!req.session.userId) {
    req.flash('error', 'Please login to access this page');
    return res.redirect('/auth/login');
  }
  next();
};

// Middleware to check if user is a driver
const requireDriver = (req, res, next) => {
  if (!req.session.userId) {
    req.flash('error', 'Please login to access this page');
    return res.redirect('/auth/login');
  }
  if (!req.user || (req.user.role !== 'driver' && req.user.role !== 'both')) {
    req.flash('error', 'Driver access required');
    return res.redirect('/');
  }
  next();
};

// Middleware to load user into req.user
const loadUser = async (req, res, next) => {
  if (req.session.userId) {
    const User = require('../models/User');
    try {
      req.user = await User.findById(req.session.userId);
      if (!req.user) {
        // User was deleted but session still exists - clear session
        req.session.destroy();
        req.user = null;
      }
    } catch (error) {
      console.error('Error loading user:', error);
      req.user = null;
    }
  }
  next();
};

module.exports = {
  requireAuth,
  requireDriver,
  loadUser
};



