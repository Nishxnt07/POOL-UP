const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  origin: {
    type: String,
    required: true,
    trim: true
  },
  destination: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  availableSeats: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  baseFare: {
    type: Number,
    required: true,
    min: 0
  },
  surgeFactor: {
    type: Number,
    default: 1.0,
    min: 1.0
  },
  finalFarePerSeat: {
    type: Number,
    required: true,
    min: 0
  },
  distanceKm: {
    type: Number,
    default: 0,
    min: 0
  },
  isMicroTrip: {
    type: Boolean,
    default: false
  },
  routeDescription: {
    type: String,
    trim: true,
    default: ''
  },
  vehicleType: {
    type: String,
    trim: true,
    default: ''
  },
  isEvRide: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for search performance
rideSchema.index({ driver: 1 });
rideSchema.index({ date: 1 });
rideSchema.index({ origin: 'text', destination: 'text' });
rideSchema.index({ isMicroTrip: 1 });
rideSchema.index({ isEvRide: 1 });

// Virtual for bookings count
rideSchema.virtual('bookings', {
  ref: 'Booking',
  localField: '_id',
  foreignField: 'ride'
});

// Virtual for available seats calculation
rideSchema.virtual('bookedSeats').get(async function() {
  const Booking = mongoose.model('Booking');
  const bookings = await Booking.find({ 
    ride: this._id, 
    status: { $in: ['pending', 'confirmed'] } 
  });
  return bookings.reduce((total, booking) => total + booking.seatsBooked, 0);
});

module.exports = mongoose.model('Ride', rideSchema);






