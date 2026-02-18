const mongoose = require('mongoose');

const safetyEventSchema = new mongoose.Schema({
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    default: null
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['route-anomaly', 'sos-triggered'],
    required: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  guardianNotified: {
    type: Boolean,
    default: false
  },
  authoritiesNotified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes
safetyEventSchema.index({ user: 1 });
safetyEventSchema.index({ booking: 1 });
safetyEventSchema.index({ severity: 1 });
safetyEventSchema.index({ createdAt: -1 });
safetyEventSchema.index({ type: 1 });

module.exports = mongoose.model('SafetyEvent', safetyEventSchema);






