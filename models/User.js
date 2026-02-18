const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  passwordHash: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other', 'prefer-not-to-say'],
    default: 'prefer-not-to-say'
  },
  role: {
    type: String,
    enum: ['rider', 'driver', 'both'],
    default: 'rider'
  },
  workplaceOrCollege: {
    type: String,
    trim: true,
    default: ''
  },
  communityOrArea: {
    type: String,
    trim: true,
    default: ''
  },
  preferredLanguage: {
    type: String,
    trim: true,
    default: 'English'
  },
  vehicleDetails: {
    make: { type: String, trim: true },
    model: { type: String, trim: true },
    numberPlate: { type: String, trim: true },
    fuelType: {
      type: String,
      enum: ['EV', 'Petrol', 'Diesel', 'CNG', ''],
      default: ''
    }
  },
  reliabilityScore: {
    type: Number,
    default: 5.0,
    min: 0,
    max: 5
  },
  greenBadgeLevel: {
    type: String,
    enum: ['none', 'green', 'super-green'],
    default: 'none'
  },
  verifiedId: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for search performance (email already indexed via unique: true)
userSchema.index({ workplaceOrCollege: 1 });
userSchema.index({ communityOrArea: 1 });

// Method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);

