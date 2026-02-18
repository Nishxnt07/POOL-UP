require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/database');
const User = require('./models/User');
const Ride = require('./models/Ride');
const Booking = require('./models/Booking');

// Connect to database
connectDB();

async function viewData() {
  try {
    console.log('📊 PoolUp Database Summary\n');
    console.log('=' .repeat(50));
    
    // Count documents
    const userCount = await User.countDocuments();
    const rideCount = await Ride.countDocuments();
    const bookingCount = await Booking.countDocuments();
    
    console.log(`\n📈 Totals:`);
    console.log(`   Users: ${userCount}`);
    console.log(`   Rides: ${rideCount}`);
    console.log(`   Bookings: ${bookingCount}`);
    
    // View Users
    console.log(`\n👥 Users (${userCount}):`);
    console.log('-'.repeat(50));
    const users = await User.find().select('name email role workplaceOrCollege greenBadgeLevel reliabilityScore');
    users.forEach((u, i) => {
      console.log(`${i + 1}. ${u.name} (${u.email})`);
      console.log(`   Role: ${u.role} | Reliability: ${u.reliabilityScore}/5.0 | Badge: ${u.greenBadgeLevel}`);
      if (u.workplaceOrCollege) {
        console.log(`   Works at: ${u.workplaceOrCollege}`);
      }
    });
    
    // View Rides
    console.log(`\n🚗 Rides (${rideCount}):`);
    console.log('-'.repeat(50));
    const rides = await Ride.find().populate('driver', 'name email').sort({ date: 1 });
    rides.forEach((r, i) => {
      const date = new Date(r.date).toLocaleDateString();
      console.log(`${i + 1}. ${r.origin} → ${r.destination}`);
      console.log(`   Driver: ${r.driver.name} | Date: ${date} at ${r.time}`);
      console.log(`   Fare: ₹${r.finalFarePerSeat} | Seats: ${r.availableSeats} | Distance: ${r.distanceKm}km`);
      if (r.isEvRide) console.log(`   🟢 EV Ride`);
      if (r.isMicroTrip) console.log(`   🔵 Micro Trip`);
    });
    
    // View Bookings
    console.log(`\n🎫 Bookings (${bookingCount}):`);
    console.log('-'.repeat(50));
    const bookings = await Booking.find()
      .populate('rider', 'name email')
      .populate({
        path: 'ride',
        populate: { path: 'driver', select: 'name' }
      })
      .sort({ createdAt: -1 });
    
    bookings.forEach((b, i) => {
      console.log(`${i + 1}. ${b.rider.name} → ${b.ride.origin} to ${b.ride.destination}`);
      console.log(`   Status: ${b.status} | Seats: ${b.seatsBooked} | Fare: ₹${b.totalFare}`);
      console.log(`   Driver: ${b.ride.driver.name}`);
    });
    
    console.log('\n' + '='.repeat(50));
    console.log('\n✅ Data loaded successfully!');
    console.log('\n💡 Tip: Use MongoDB Compass or the web app to explore more details.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error viewing data:', error);
    process.exit(1);
  }
}

// Wait for connection then view data
setTimeout(() => {
  viewData();
}, 1000);





