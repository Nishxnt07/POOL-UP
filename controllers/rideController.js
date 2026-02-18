const Ride = require('../models/Ride');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { calculateFare, getFareExplanation } = require('../utils/fareCalculation');
const { calculateSocialMatch, sortRidesBySocialMatch } = require('../utils/socialMatching');
const { getReliabilityLabel } = require('../utils/reliabilityScore');

// GET / - Homepage with search
exports.homepage = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Get upcoming rides
    const upcomingRides = await Ride.find({
      date: { $gte: today }
    })
    .populate('driver', 'name reliabilityScore greenBadgeLevel vehicleDetails')
    .sort({ date: 1, time: 1 })
    .limit(6);
    
    res.render('rides/home', {
      title: 'PoolUp - Smart Carpooling',
      rides: upcomingRides,
      user: req.user || null
    });
  } catch (error) {
    console.error('Homepage error:', error);
    req.flash('error', 'Error loading homepage');
    res.render('rides/home', {
      title: 'PoolUp - Smart Carpooling',
      rides: [],
      user: req.user || null
    });
  }
};

// GET /rides/search - Search rides
exports.searchRides = async (req, res) => {
  try {
    const { origin, destination, date, sameWorkplace, sameCommunity, sameLanguage, sameGender, microTripOnly } = req.query;
    const user = req.user;
    
    // Build query
    const query = {};
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    query.date = { $gte: today };
    
    if (origin) {
      query.origin = { $regex: origin, $options: 'i' };
    }
    
    if (destination) {
      query.destination = { $regex: destination, $options: 'i' };
    }
    
    if (date) {
      const searchDate = new Date(date);
      const nextDay = new Date(searchDate);
      nextDay.setDate(nextDay.getDate() + 1);
      query.date = { $gte: searchDate, $lt: nextDay };
    }
    
    if (microTripOnly === 'true') {
      query.isMicroTrip = true;
    }
    
    // Fetch rides
    let rides = await Ride.find(query)
      .populate('driver', 'name workplaceOrCollege communityOrArea preferredLanguage gender reliabilityScore greenBadgeLevel vehicleDetails')
      .sort({ date: 1, time: 1 });
    
    // Filter by social matching criteria
    if (user) {
      if (sameWorkplace === 'true' && user.workplaceOrCollege) {
        rides = rides.filter(ride => 
          ride.driver.workplaceOrCollege && 
          ride.driver.workplaceOrCollege.toLowerCase() === user.workplaceOrCollege.toLowerCase()
        );
      }
      
      if (sameCommunity === 'true' && user.communityOrArea) {
        rides = rides.filter(ride => 
          ride.driver.communityOrArea && 
          ride.driver.communityOrArea.toLowerCase() === user.communityOrArea.toLowerCase()
        );
      }
      
      if (sameLanguage === 'true' && user.preferredLanguage) {
        rides = rides.filter(ride => 
          ride.driver.preferredLanguage && 
          ride.driver.preferredLanguage.toLowerCase() === user.preferredLanguage.toLowerCase()
        );
      }
      
      if (sameGender === 'true' && user.gender) {
        rides = rides.filter(ride => ride.driver.gender === user.gender);
      }
      
      // Sort by social match
      rides = sortRidesBySocialMatch(rides, user);
    } else {
      // Convert to plain objects for consistency
      rides = rides.map(ride => ({
        ...ride.toObject(),
        socialMatch: { score: 0, tags: [], hasMatch: false }
      }));
    }
    
    // Add match info and available seats
    for (let ride of rides) {
      if (user) {
        ride.socialMatch = calculateSocialMatch(user, ride.driver);
      }
      
      const bookings = await Booking.find({
        ride: ride._id,
        status: { $in: ['pending', 'confirmed'] }
      });
      ride.bookedSeats = bookings.reduce((sum, b) => sum + b.seatsBooked, 0);
      ride.availableSeatsNow = ride.availableSeats - ride.bookedSeats;
    }
    
    res.render('rides/search', {
      title: 'Search Rides - PoolUp',
      rides,
      searchParams: req.query,
      user: user || null
    });
  } catch (error) {
    console.error('Search error:', error);
    req.flash('error', 'Error searching rides');
    res.render('rides/search', {
      title: 'Search Rides - PoolUp',
      rides: [],
      searchParams: {},
      user: req.user || null
    });
  }
};

// GET /rides/new - Create ride form
exports.newRide = (req, res) => {
  if (!req.user || (req.user.role !== 'driver' && req.user.role !== 'both')) {
    req.flash('error', 'Only drivers can create rides');
    return res.redirect('/');
  }
  
  res.render('rides/new', {
    title: 'Create Ride - PoolUp',
    errors: [],
    formData: {},
    user: req.user
  });
};

// POST /rides - Create ride
exports.createRide = async (req, res) => {
  try {
    const { origin, destination, date, time, availableSeats, baseFare, distanceKm, isMicroTrip, routeDescription } = req.body;
    
    const driver = await User.findById(req.user._id);
    if (!driver || (driver.role !== 'driver' && driver.role !== 'both')) {
      req.flash('error', 'Only drivers can create rides');
      return res.redirect('/');
    }
    
    // Combine date and time
    const rideDateTime = new Date(`${date}T${time}`);
    
    // Calculate fare
    const fareBreakdown = calculateFare(
      parseFloat(distanceKm) || 10,
      parseFloat(baseFare) || 50,
      rideDateTime,
      1
    );
    
    // Check if EV ride
    const isEvRide = driver.vehicleDetails && 
                    driver.vehicleDetails.fuelType && 
                    (driver.vehicleDetails.fuelType === 'EV' || driver.vehicleDetails.fuelType === 'CNG');
    
    // Create ride
    const ride = new Ride({
      driver: driver._id,
      origin,
      destination,
      date: rideDateTime,
      time,
      availableSeats: parseInt(availableSeats),
      baseFare: parseFloat(baseFare),
      surgeFactor: fareBreakdown.surgeFactor,
      finalFarePerSeat: fareBreakdown.farePerSeat,
      distanceKm: parseFloat(distanceKm) || 10,
      isMicroTrip: isMicroTrip === 'true' || isMicroTrip === true,
      routeDescription: routeDescription || '',
      vehicleType: driver.vehicleDetails ? `${driver.vehicleDetails.make} ${driver.vehicleDetails.model}` : '',
      isEvRide
    });
    
    await ride.save();
    
    req.flash('success', 'Ride created successfully!');
    res.redirect(`/rides/${ride._id}`);
  } catch (error) {
    console.error('Create ride error:', error);
    req.flash('error', 'Error creating ride');
    res.render('rides/new', {
      title: 'Create Ride - PoolUp',
      errors: [{ msg: 'Error creating ride. Please try again.' }],
      formData: req.body,
      user: req.user
    });
  }
};

// GET /rides/:id - Ride details
exports.rideDetails = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('driver', 'name phone workplaceOrCollege communityOrArea preferredLanguage gender reliabilityScore greenBadgeLevel vehicleDetails verifiedId');
    
    if (!ride) {
      req.flash('error', 'Ride not found');
      return res.redirect('/rides/search');
    }
    
    // Get bookings
    const bookings = await Booking.find({
      ride: ride._id,
      status: { $in: ['pending', 'confirmed'] }
    }).populate('rider', 'name');
    
    const bookedSeats = bookings.reduce((sum, b) => sum + b.seatsBooked, 0);
    const availableSeatsNow = ride.availableSeats - bookedSeats;
    
    // Calculate fare breakdown
    const fareBreakdown = calculateFare(
      ride.distanceKm,
      ride.baseFare,
      ride.date,
      1
    );
    fareBreakdown.surgeFactor = ride.surgeFactor;
    fareBreakdown.farePerSeat = ride.finalFarePerSeat;
    
    // Social match
    let socialMatch = { score: 0, tags: [], hasMatch: false };
    if (req.user) {
      socialMatch = calculateSocialMatch(req.user, ride.driver);
    }
    
    // Reliability
    const reliabilityLabel = getReliabilityLabel(ride.driver.reliabilityScore);
    
    // Check if user already booked
    let userBooking = null;
    if (req.user) {
      userBooking = await Booking.findOne({
        ride: ride._id,
        rider: req.user._id,
        status: { $in: ['pending', 'confirmed'] }
      });
    }
    
    res.render('rides/details', {
      title: `Ride Details - PoolUp`,
      ride,
      bookings,
      bookedSeats,
      availableSeatsNow,
      fareBreakdown,
      fareExplanation: getFareExplanation(fareBreakdown),
      socialMatch,
      reliabilityLabel,
      userBooking,
      user: req.user || null
    });
  } catch (error) {
    console.error('Ride details error:', error);
    req.flash('error', 'Error loading ride details');
    res.redirect('/rides/search');
  }
};

// GET /rides/:id/edit - Edit ride form
exports.editRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    
    if (!ride) {
      req.flash('error', 'Ride not found');
      return res.redirect('/');
    }
    
    if (ride.driver.toString() !== req.user._id.toString()) {
      req.flash('error', 'You can only edit your own rides');
      return res.redirect(`/rides/${ride._id}`);
    }
    
    res.render('rides/edit', {
      title: 'Edit Ride - PoolUp',
      ride,
      errors: [],
      user: req.user
    });
  } catch (error) {
    console.error('Edit ride error:', error);
    req.flash('error', 'Error loading ride');
    res.redirect('/');
  }
};

// POST /rides/:id/update - Update ride
exports.updateRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    
    if (!ride) {
      req.flash('error', 'Ride not found');
      return res.redirect('/');
    }
    
    if (ride.driver.toString() !== req.user._id.toString()) {
      req.flash('error', 'You can only edit your own rides');
      return res.redirect(`/rides/${ride._id}`);
    }
    
    const { origin, destination, date, time, availableSeats, baseFare, distanceKm, isMicroTrip, routeDescription } = req.body;
    
    const rideDateTime = new Date(`${date}T${time}`);
    
    // Recalculate fare
    const fareBreakdown = calculateFare(
      parseFloat(distanceKm) || ride.distanceKm,
      parseFloat(baseFare) || ride.baseFare,
      rideDateTime,
      1
    );
    
    // Update ride
    ride.origin = origin;
    ride.destination = destination;
    ride.date = rideDateTime;
    ride.time = time;
    ride.availableSeats = parseInt(availableSeats);
    ride.baseFare = parseFloat(baseFare);
    ride.surgeFactor = fareBreakdown.surgeFactor;
    ride.finalFarePerSeat = fareBreakdown.farePerSeat;
    ride.distanceKm = parseFloat(distanceKm) || ride.distanceKm;
    ride.isMicroTrip = isMicroTrip === 'true' || isMicroTrip === true;
    ride.routeDescription = routeDescription || ride.routeDescription;
    
    await ride.save();
    
    req.flash('success', 'Ride updated successfully!');
    res.redirect(`/rides/${ride._id}`);
  } catch (error) {
    console.error('Update ride error:', error);
    req.flash('error', 'Error updating ride');
    res.redirect(`/rides/${req.params.id}/edit`);
  }
};

// POST /rides/:id/cancel - Cancel ride
exports.cancelRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    
    if (!ride) {
      req.flash('error', 'Ride not found');
      return res.redirect('/');
    }
    
    if (ride.driver.toString() !== req.user._id.toString()) {
      req.flash('error', 'You can only cancel your own rides');
      return res.redirect(`/rides/${ride._id}`);
    }
    
    // Cancel all bookings
    const bookings = await Booking.find({
      ride: ride._id,
      status: { $in: ['pending', 'confirmed'] }
    });
    
    for (const booking of bookings) {
      booking.status = 'cancelled';
      await booking.save();
      
      // Update reliability score
      const { updateReliabilityScore, isLastMinuteCancellation } = require('../utils/reliabilityScore');
      await updateReliabilityScore(req.user._id, 'cancel', isLastMinuteCancellation(ride.date));
    }
    
    // Delete ride
    await Ride.findByIdAndDelete(ride._id);
    
    req.flash('success', 'Ride cancelled. All bookings have been cancelled.');
    res.redirect('/dashboard/driver');
  } catch (error) {
    console.error('Cancel ride error:', error);
    req.flash('error', 'Error cancelling ride');
    res.redirect(`/rides/${req.params.id}`);
  }
};






