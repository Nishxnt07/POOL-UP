const User = require('../models/User');
const bcrypt = require('bcrypt');

// GET /profile - View and edit profile
exports.getProfile = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      req.flash('error', 'User not found. Please login again.');
      return res.redirect('/auth/login');
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      req.flash('error', 'User not found. Please login again.');
      return res.redirect('/auth/login');
    }
    
    res.render('profile/index', {
      title: 'My Profile - PoolUp',
      user,
      errors: [],
      success: null
    });
  } catch (error) {
    console.error('Get profile error:', error);
    req.flash('error', 'Error loading profile');
    res.redirect('/');
  }
};

// POST /profile - Update profile
exports.updateProfile = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      req.flash('error', 'User not found. Please login again.');
      return res.redirect('/auth/login');
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      req.flash('error', 'User not found. Please login again.');
      return res.redirect('/auth/login');
    }
    const {
      name,
      phone,
      gender,
      role,
      workplaceOrCollege,
      communityOrArea,
      preferredLanguage,
      vehicleMake,
      vehicleModel,
      vehicleNumberPlate,
      vehicleFuelType
    } = req.body;
    
    // Update basic info
    user.name = name || user.name;
    user.phone = phone || user.phone;
    user.gender = gender || user.gender;
    user.role = role || user.role;
    user.workplaceOrCollege = workplaceOrCollege || '';
    user.communityOrArea = communityOrArea || '';
    user.preferredLanguage = preferredLanguage || user.preferredLanguage;
    
    // Update vehicle details if driver
    if (role === 'driver' || role === 'both') {
      user.vehicleDetails = {
        make: vehicleMake || '',
        model: vehicleModel || '',
        numberPlate: vehicleNumberPlate || '',
        fuelType: vehicleFuelType || ''
      };
      
      // Update EV ride flag for existing rides
      const isEvRide = vehicleFuelType === 'EV' || vehicleFuelType === 'CNG';
      await require('../models/Ride').updateMany(
        { driver: user._id },
        { isEvRide }
      );
    }
    
    await user.save();
    
    req.flash('success', 'Profile updated successfully!');
    res.redirect('/profile');
  } catch (error) {
    console.error('Update profile error:', error);
    req.flash('error', 'Error updating profile');
    res.redirect('/profile');
  }
};

// POST /profile/password - Change password
exports.changePassword = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      req.flash('error', 'User not found. Please login again.');
      return res.redirect('/auth/login');
    }
    
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    if (newPassword !== confirmPassword) {
      req.flash('error', 'New passwords do not match');
      return res.redirect('/profile');
    }
    
    if (newPassword.length < 6) {
      req.flash('error', 'Password must be at least 6 characters');
      return res.redirect('/profile');
    }
    
    const user = await User.findById(req.user._id);
    if (!user) {
      req.flash('error', 'User not found. Please login again.');
      return res.redirect('/auth/login');
    }
    const isMatch = await user.comparePassword(currentPassword);
    
    if (!isMatch) {
      req.flash('error', 'Current password is incorrect');
      return res.redirect('/profile');
    }
    
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    
    req.flash('success', 'Password changed successfully!');
    res.redirect('/profile');
  } catch (error) {
    console.error('Change password error:', error);
    req.flash('error', 'Error changing password');
    res.redirect('/profile');
  }
};



