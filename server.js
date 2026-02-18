require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const connectDB = require('./config/database');
const sessionConfig = require('./config/session');
const { loadUser, requireAuth } = require('./middleware/auth');

// Connect to database
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Session middleware
app.use(session(sessionConfig));

// Flash messages
app.use(flash());

// Load user into req.user for all routes
app.use(loadUser);

// Make user and flash messages available to all views
app.use((req, res, next) => {
  res.locals.user = req.user || null;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// View engine setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Controllers
const rideController = require('./controllers/rideController');
const bookingController = require('./controllers/bookingController');

// Homepage route
app.get('/', rideController.homepage);

// Booking route (POST /rides/:id/book)
app.post('/rides/:id/book', requireAuth, loadUser, bookingController.createBooking);

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/rides', require('./routes/rides'));
app.use('/bookings', require('./routes/bookings'));
app.use('/safety', require('./routes/safety'));
app.use('/dashboard', require('./routes/dashboard'));
app.use('/profile', require('./routes/profile'));
app.use('/admin', require('./routes/admin'));

// 404 handler
app.use((req, res) => {
  res.status(404).render('error/404', {
    title: 'Page Not Found - PoolUp',
    user: res.locals.user
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).render('error/500', {
    title: 'Server Error - PoolUp',
    user: res.locals.user,
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`PoolUp server running on http://localhost:${PORT}`);
});

