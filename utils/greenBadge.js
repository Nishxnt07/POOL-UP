const User = require('../models/User');
const Booking = require('../models/Booking');
const Ride = require('../models/Ride');

/**
 * Check and update user's green badge level
 * @param {String} userId - User ID
 */
async function updateGreenBadgeLevel(userId) {
  try {
    const user = await User.findById(userId);
    if (!user) return;
    
    // Count eco-friendly rides (as driver or rider)
    const ecoRides = await Ride.find({
      $or: [{ driver: userId, isEvRide: true }],
      date: { $lt: new Date() }
    });
    
    const ecoBookings = await Booking.find({
      rider: userId,
      status: { $in: ['completed'] }
    }).populate('ride');
    
    const completedEcoBookings = ecoBookings.filter(booking => booking.ride && booking.ride.isEvRide);
    
    const totalEcoRides = ecoRides.length + completedEcoBookings.length;
    
    // Update badge level
    if (totalEcoRides >= 20) {
      user.greenBadgeLevel = 'super-green';
    } else if (totalEcoRides >= 5) {
      user.greenBadgeLevel = 'green';
    } else {
      user.greenBadgeLevel = 'none';
    }
    
    await user.save();
    return user.greenBadgeLevel;
  } catch (error) {
    console.error('Error updating green badge:', error);
    return null;
  }
}

/**
 * Estimate CO2 saved (in kg) for a ride
 * @param {Number} distanceKm - Distance in kilometers
 * @param {Boolean} isEvRide - Whether it's an EV ride
 * @param {Number} seatsFilled - Number of seats filled
 * @returns {Number} Estimated CO2 saved in kg
 */
function estimateCO2Saved(distanceKm, isEvRide, seatsFilled) {
  // Average car emits ~120g CO2 per km
  // EV emits ~50g CO2 per km (from grid)
  // Each person in carpool saves one car trip
  const co2PerKmPerCar = isEvRide ? 0.05 : 0.12; // kg per km
  const carsSaved = seatsFilled; // Each seat filled = one car saved
  const co2Saved = distanceKm * co2PerKmPerCar * carsSaved;
  
  return Math.round(co2Saved * 100) / 100;
}

/**
 * Get monthly CO2 saved for a user
 * @param {String} userId - User ID
 * @returns {Number} Total CO2 saved this month in kg
 */
async function getMonthlyCO2Saved(userId) {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    // As driver
    const rides = await Ride.find({
      driver: userId,
      date: { $gte: startOfMonth, $lt: now }
    }).populate('bookings');
    
    // As rider
    const bookings = await Booking.find({
      rider: userId,
      status: 'completed',
      createdAt: { $gte: startOfMonth }
    }).populate('ride');
    
    let totalCO2 = 0;
    
    // Calculate from rides
    for (const ride of rides) {
      const bookings = await Booking.find({
        ride: ride._id,
        status: 'completed'
      });
      const seatsFilled = bookings.reduce((sum, b) => sum + b.seatsBooked, 0);
      totalCO2 += estimateCO2Saved(ride.distanceKm, ride.isEvRide, seatsFilled);
    }
    
    // Add from bookings (only count unique rides)
    const uniqueRideIds = new Set();
    for (const booking of bookings) {
      if (booking.ride && !uniqueRideIds.has(booking.ride._id.toString())) {
        uniqueRideIds.add(booking.ride._id.toString());
        const allBookings = await Booking.find({
          ride: booking.ride._id,
          status: 'completed'
        });
        const seatsFilled = allBookings.reduce((sum, b) => sum + b.seatsBooked, 0);
        totalCO2 += estimateCO2Saved(booking.ride.distanceKm, booking.ride.isEvRide, seatsFilled);
      }
    }
    
    return Math.round(totalCO2 * 100) / 100;
  } catch (error) {
    console.error('Error calculating monthly CO2:', error);
    return 0;
  }
}

module.exports = {
  updateGreenBadgeLevel,
  estimateCO2Saved,
  getMonthlyCO2Saved
};






