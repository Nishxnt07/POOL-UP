const bcrypt = require('bcrypt');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

// GET /auth/signup
exports.getSignup = (req, res) => {
  res.render('auth/signup', { 
    title: 'Sign Up - PoolUp',
    errors: [],
    formData: {}
  });
};

// POST /auth/signup
exports.postSignup = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('auth/signup', {
        title: 'Sign Up - PoolUp',
        errors: errors.array(),
        formData: req.body
      });
    }
    
    try {
      const { name, email, password, phone, gender, role, workplaceOrCollege, communityOrArea, preferredLanguage } = req.body;
      
      // Check if user exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        req.flash('error', 'Email already registered');
        return res.render('auth/signup', {
          title: 'Sign Up - PoolUp',
          errors: [{ msg: 'Email already registered' }],
          formData: req.body
        });
      }
      
      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);
      
      // Create user
      const user = new User({
        name,
        email,
        passwordHash,
        phone,
        gender: gender || 'prefer-not-to-say',
        role: role || 'rider',
        workplaceOrCollege: workplaceOrCollege || '',
        communityOrArea: communityOrArea || '',
        preferredLanguage: preferredLanguage || 'English'
      });
      
      await user.save();
      
      req.flash('success', 'Account created successfully! Please login.');
      res.redirect('/auth/login');
    } catch (error) {
      console.error('Signup error:', error);
      req.flash('error', 'An error occurred during signup');
      res.render('auth/signup', {
        title: 'Sign Up - PoolUp',
        errors: [{ msg: 'An error occurred. Please try again.' }],
        formData: req.body
      });
    }
  }
];

// GET /auth/login
exports.getLogin = (req, res) => {
  res.render('auth/login', { 
    title: 'Login - PoolUp',
    errors: [],
    formData: {}
  });
};

// POST /auth/login
exports.postLogin = [
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password').notEmpty().withMessage('Password is required'),
  
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('auth/login', {
        title: 'Login - PoolUp',
        errors: errors.array(),
        formData: req.body
      });
    }
    
    try {
      const { email, password } = req.body;
      
      // Find user
      const user = await User.findOne({ email });
      if (!user) {
        req.flash('error', 'Invalid email or password');
        return res.render('auth/login', {
          title: 'Login - PoolUp',
          errors: [{ msg: 'Invalid email or password' }],
          formData: req.body
        });
      }
      
      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        req.flash('error', 'Invalid email or password');
        return res.render('auth/login', {
          title: 'Login - PoolUp',
          errors: [{ msg: 'Invalid email or password' }],
          formData: req.body
        });
      }
      
      // Set session
      req.session.userId = user._id;
      req.session.userRole = user.role;
      
      req.flash('success', `Welcome back, ${user.name}!`);
      res.redirect('/');
    } catch (error) {
      console.error('Login error:', error);
      req.flash('error', 'An error occurred during login');
      res.render('auth/login', {
        title: 'Login - PoolUp',
        errors: [{ msg: 'An error occurred. Please try again.' }],
        formData: req.body
      });
    }
  }
];

// POST /auth/logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
};






