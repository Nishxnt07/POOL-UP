require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/database');
const User = require('./models/User');
const Ride = require('./models/Ride');
const Booking = require('./models/Booking');

// Connect to database
connectDB();

async function seedData() {
  try {
    console.log('🌱 Starting to seed database...');
    
    // Clear existing data (optional - comment out if you want to keep existing data)
    await User.deleteMany({});
    await Ride.deleteMany({});
    await Booking.deleteMany({});
    console.log('✅ Cleared existing data');
    
    // Create sample users
    const passwordHash = await bcrypt.hash('password123', 10);
    
    const users = [
      {
        name: 'Rajesh Kumar',
        email: 'rajesh@example.com',
        passwordHash,
        phone: '+91 98765 43210',
        gender: 'male',
        role: 'both',
        workplaceOrCollege: 'Infosys',
        communityOrArea: 'Koramangala',
        preferredLanguage: 'Hindi',
        vehicleDetails: {
          make: 'Tesla',
          model: 'Model 3',
          numberPlate: 'KA-01-AB-1234',
          fuelType: 'EV'
        },
        reliabilityScore: 4.8,
        greenBadgeLevel: 'super-green'
      },
      {
        name: 'Priya Sharma',
        email: 'priya@example.com',
        passwordHash,
        phone: '+91 98765 43211',
        gender: 'female',
        role: 'both',
        workplaceOrCollege: 'Google',
        communityOrArea: 'Indiranagar',
        preferredLanguage: 'English',
        vehicleDetails: {
          make: 'Tata',
          model: 'Nexon EV',
          numberPlate: 'KA-02-CD-5678',
          fuelType: 'EV'
        },
        reliabilityScore: 4.9,
        greenBadgeLevel: 'super-green'
      },
      {
        name: 'Amit Patel',
        email: 'amit@example.com',
        passwordHash,
        phone: '+91 98765 43212',
        gender: 'male',
        role: 'driver',
        workplaceOrCollege: 'Wipro',
        communityOrArea: 'Whitefield',
        preferredLanguage: 'Gujarati',
        vehicleDetails: {
          make: 'Maruti',
          model: 'Swift',
          numberPlate: 'KA-03-EF-9012',
          fuelType: 'Petrol'
        },
        reliabilityScore: 4.5,
        greenBadgeLevel: 'green'
      },
      {
        name: 'Sneha Reddy',
        email: 'sneha@example.com',
        passwordHash,
        phone: '+91 98765 43213',
        gender: 'female',
        role: 'rider',
        workplaceOrCollege: 'Google',
        communityOrArea: 'Indiranagar',
        preferredLanguage: 'Telugu',
        reliabilityScore: 4.7
      },
      {
        name: 'Vikram Singh',
        email: 'vikram@example.com',
        passwordHash,
        phone: '+91 98765 43214',
        gender: 'male',
        role: 'driver',
        workplaceOrCollege: 'TCS',
        communityOrArea: 'HSR Layout',
        preferredLanguage: 'Hindi',
        vehicleDetails: {
          make: 'Hyundai',
          model: 'i20',
          numberPlate: 'KA-04-GH-3456',
          fuelType: 'CNG'
        },
        reliabilityScore: 4.6,
        greenBadgeLevel: 'green'
      },
      {
        name: 'Anita Desai',
        email: 'anita@example.com',
        passwordHash,
        phone: '+91 98765 43215',
        gender: 'female',
        role: 'rider',
        workplaceOrCollege: 'Infosys',
        communityOrArea: 'Koramangala',
        preferredLanguage: 'Marathi',
        reliabilityScore: 4.8
      },
      {
        name: 'Karan Mehta',
        email: 'karan@example.com',
        passwordHash,
        phone: '+91 98765 43216',
        gender: 'male',
        role: 'driver',
        workplaceOrCollege: 'Flipkart',
        communityOrArea: 'JP Nagar',
        preferredLanguage: 'Hindi',
        vehicleDetails: {
          make: 'Mahindra',
          model: 'XUV400',
          numberPlate: 'KA-05-JK-1122',
          fuelType: 'EV'
        },
        reliabilityScore: 4.4,
        greenBadgeLevel: 'super-green'
      },
      {
        name: 'Deepa Nair',
        email: 'deepa@example.com',
        passwordHash,
        phone: '+91 98765 43217',
        gender: 'female',
        role: 'rider',
        workplaceOrCollege: 'Amazon',
        communityOrArea: 'Malleshwaram',
        preferredLanguage: 'Malayalam',
        reliabilityScore: 4.6
      },
      {
        name: 'Mohan Bhat',
        email: 'mohan@example.com',
        passwordHash,
        phone: '+91 98765 43218',
        gender: 'male',
        role: 'driver',
        workplaceOrCollege: 'Mindtree',
        communityOrArea: 'Yelahanka',
        preferredLanguage: 'Kannada',
        vehicleDetails: {
          make: 'Honda',
          model: 'City',
          numberPlate: 'KA-04-YY-4567',
          fuelType: 'CNG'
        },
        reliabilityScore: 4.3,
        greenBadgeLevel: 'green'
      },
      {
        name: 'Ritu Verma',
        email: 'ritu@example.com',
        passwordHash,
        phone: '+91 98765 43219',
        gender: 'female',
        role: 'both',
        workplaceOrCollege: 'Accenture',
        communityOrArea: 'Bellandur',
        preferredLanguage: 'Hindi',
        vehicleDetails: {
          make: 'Kia',
          model: 'Seltos',
          numberPlate: 'KA-03-ZZ-3344',
          fuelType: 'Diesel'
        },
        reliabilityScore: 4.5
      },
      {
        name: 'Arjun Das',
        email: 'arjun@example.com',
        passwordHash,
        phone: '+91 98765 43220',
        gender: 'male',
        role: 'driver',
        workplaceOrCollege: 'Infosys',
        communityOrArea: 'Banashankari',
        preferredLanguage: 'English',
        vehicleDetails: {
          make: 'Toyota',
          model: 'Innova',
          numberPlate: 'KA-01-AA-7788',
          fuelType: 'Diesel'
        },
        reliabilityScore: 4.2
      },
      {
        name: 'Meera Iyer',
        email: 'meera@example.com',
        passwordHash,
        phone: '+91 98765 43221',
        gender: 'female',
        role: 'both',
        workplaceOrCollege: 'IBM',
        communityOrArea: 'Malleshwaram',
        preferredLanguage: 'English',
        vehicleDetails: {
          make: 'MG',
          model: 'ZS EV',
          numberPlate: 'KA-02-BB-9900',
          fuelType: 'EV'
        },
        reliabilityScore: 4.7,
        greenBadgeLevel: 'super-green'
      },
      {
        name: 'Sameer Khan',
        email: 'sameer@example.com',
        passwordHash,
        phone: '+91 98765 43222',
        gender: 'male',
        role: 'rider',
        workplaceOrCollege: 'IBM',
        communityOrArea: 'Hebbal',
        preferredLanguage: 'Urdu',
        reliabilityScore: 4.1
      },
      {
        name: 'Lavanya Gupta',
        email: 'lavanya@example.com',
        passwordHash,
        phone: '+91 98765 43223',
        gender: 'female',
        role: 'driver',
        workplaceOrCollege: 'Bosch',
        communityOrArea: 'BTM Layout',
        preferredLanguage: 'English',
        vehicleDetails: {
          make: 'Hyundai',
          model: 'Verna',
          numberPlate: 'KA-05-CC-6677',
          fuelType: 'Petrol'
        },
        reliabilityScore: 4.6,
        greenBadgeLevel: 'green'
      },
      {
        name: 'Rahul Roy',
        email: 'rahul@example.com',
        passwordHash,
        phone: '+91 98765 43224',
        gender: 'male',
        role: 'rider',
        workplaceOrCollege: 'StartUp Hub',
        communityOrArea: 'BTM Layout',
        preferredLanguage: 'Bengali',
        reliabilityScore: 4.0
      }
    ];
    
    const createdUsers = await User.insertMany(users);
    console.log(`✅ Created ${createdUsers.length} users`);
    
    // Create sample rides
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dayAfter = new Date(today);
    dayAfter.setDate(dayAfter.getDate() + 2);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const weekend = new Date(today);
    weekend.setDate(weekend.getDate() + 3);
    const inTwoWeeks = new Date(today);
    inTwoWeeks.setDate(inTwoWeeks.getDate() + 14);
    
    const rides = [
      {
        driver: createdUsers[0]._id, // Rajesh - EV
        origin: 'Koramangala',
        destination: 'Infosys, Electronic City',
        date: tomorrow,
        time: '08:30',
        availableSeats: 3,
        baseFare: 50,
        surgeFactor: 1.2,
        finalFarePerSeat: 79,
        distanceKm: 15,
        isMicroTrip: true,
        routeDescription: 'Via Silk Board, Electronic City Flyover',
        vehicleType: 'Tesla Model 3',
        isEvRide: true
      },
      {
        driver: createdUsers[1]._id, // Priya - EV
        origin: 'Indiranagar Metro Station',
        destination: 'Google Office, Manyata Tech Park',
        date: tomorrow,
        time: '09:00',
        availableSeats: 2,
        baseFare: 60,
        surgeFactor: 1.2,
        finalFarePerSeat: 89,
        distanceKm: 12,
        isMicroTrip: true,
        routeDescription: 'Direct route via Hebbal',
        vehicleType: 'Tata Nexon EV',
        isEvRide: true
      },
      {
        driver: createdUsers[2]._id, // Amit - Petrol
        origin: 'Whitefield',
        destination: 'Wipro, Sarjapur',
        date: dayAfter,
        time: '08:00',
        availableSeats: 4,
        baseFare: 45,
        surgeFactor: 1.0,
        finalFarePerSeat: 60,
        distanceKm: 18,
        isMicroTrip: false,
        routeDescription: 'Via Outer Ring Road',
        vehicleType: 'Maruti Swift',
        isEvRide: false
      },
      {
        driver: createdUsers[0]._id, // Rajesh - EV
        origin: 'Koramangala',
        destination: 'MG Road Metro Station',
        date: dayAfter,
        time: '18:30',
        availableSeats: 2,
        baseFare: 40,
        surgeFactor: 1.2,
        finalFarePerSeat: 63,
        distanceKm: 8,
        isMicroTrip: true,
        routeDescription: 'Short commute to metro',
        vehicleType: 'Tesla Model 3',
        isEvRide: true
      },
      {
        driver: createdUsers[4]._id, // Vikram - CNG
        origin: 'HSR Layout',
        destination: 'TCS, Whitefield',
        date: nextWeek,
        time: '07:45',
        availableSeats: 3,
        baseFare: 55,
        surgeFactor: 1.2,
        finalFarePerSeat: 81,
        distanceKm: 22,
        isMicroTrip: false,
        routeDescription: 'Via Outer Ring Road, KR Puram',
        vehicleType: 'Hyundai i20',
        isEvRide: false
      },
      {
        driver: createdUsers[1]._id, // Priya - EV
        origin: 'Indiranagar',
        destination: 'Bangalore Airport',
        date: nextWeek,
        time: '06:00',
        availableSeats: 1,
        baseFare: 150,
        surgeFactor: 1.0,
        finalFarePerSeat: 185,
        distanceKm: 35,
        isMicroTrip: false,
        routeDescription: 'Via Hebbal, NH 7',
        vehicleType: 'Tata Nexon EV',
        isEvRide: true
      },
      {
        driver: createdUsers[0]._id, // Rajesh - EV
        origin: 'Koramangala',
        destination: 'Infosys, Electronic City',
        date: nextWeek,
        time: '08:30',
        availableSeats: 2,
        baseFare: 50,
        surgeFactor: 1.0,
        finalFarePerSeat: 65,
        distanceKm: 15,
        isMicroTrip: true,
        routeDescription: 'Regular office commute',
        vehicleType: 'Tesla Model 3',
        isEvRide: true
      },
      {
        driver: createdUsers[2]._id, // Amit - Petrol
        origin: 'Whitefield',
        destination: 'Manyata Tech Park',
        date: tomorrow,
        time: '17:30',
        availableSeats: 3,
        baseFare: 50,
        surgeFactor: 1.2,
        finalFarePerSeat: 75,
        distanceKm: 14,
        isMicroTrip: false,
        routeDescription: 'Return journey',
        vehicleType: 'Maruti Swift',
        isEvRide: false
      },
      {
        driver: createdUsers[6]._id, // Karan - EV
        origin: 'JP Nagar',
        destination: 'Flipkart, Embassy Tech Village',
        date: weekend,
        time: '07:50',
        availableSeats: 3,
        baseFare: 55,
        surgeFactor: 1.1,
        finalFarePerSeat: 75,
        distanceKm: 16,
        isMicroTrip: false,
        routeDescription: 'Via Outer Ring Road, Bellandur',
        vehicleType: 'Mahindra XUV400',
        isEvRide: true
      },
      {
        driver: createdUsers[11]._id, // Meera - EV
        origin: 'Malleshwaram',
        destination: 'MG Road Metro Station',
        date: weekend,
        time: '09:15',
        availableSeats: 2,
        baseFare: 45,
        surgeFactor: 1.0,
        finalFarePerSeat: 60,
        distanceKm: 7,
        isMicroTrip: true,
        routeDescription: 'Morning metro drop',
        vehicleType: 'MG ZS EV',
        isEvRide: true
      },
      {
        driver: createdUsers[9]._id, // Ritu - Diesel
        origin: 'Bellandur',
        destination: 'Electronic City Phase 1',
        date: dayAfter,
        time: '08:10',
        availableSeats: 3,
        baseFare: 60,
        surgeFactor: 1.1,
        finalFarePerSeat: 82,
        distanceKm: 19,
        isMicroTrip: false,
        routeDescription: 'Via Silk Board',
        vehicleType: 'Kia Seltos',
        isEvRide: false
      },
      {
        driver: createdUsers[8]._id, // Mohan - CNG
        origin: 'Yelahanka',
        destination: 'Manyata Tech Park',
        date: tomorrow,
        time: '08:20',
        availableSeats: 4,
        baseFare: 50,
        surgeFactor: 1.0,
        finalFarePerSeat: 68,
        distanceKm: 13,
        isMicroTrip: false,
        routeDescription: 'Office commute via Hebbal',
        vehicleType: 'Honda City',
        isEvRide: false
      },
      {
        driver: createdUsers[10]._id, // Arjun - Diesel
        origin: 'Banashankari',
        destination: 'Electronic City Phase 2',
        date: inTwoWeeks,
        time: '07:25',
        availableSeats: 4,
        baseFare: 65,
        surgeFactor: 1.2,
        finalFarePerSeat: 95,
        distanceKm: 24,
        isMicroTrip: false,
        routeDescription: 'Via NICE Road',
        vehicleType: 'Toyota Innova',
        isEvRide: false
      },
      {
        driver: createdUsers[13]._id, // Lavanya - Petrol
        origin: 'BTM Layout',
        destination: 'Indiranagar',
        date: dayAfter,
        time: '10:00',
        availableSeats: 2,
        baseFare: 40,
        surgeFactor: 1.0,
        finalFarePerSeat: 55,
        distanceKm: 10,
        isMicroTrip: true,
        routeDescription: 'Via Koramangala 100ft Road',
        vehicleType: 'Hyundai Verna',
        isEvRide: false
      },
      {
        driver: createdUsers[1]._id, // Priya - EV
        origin: 'Indiranagar',
        destination: 'Manyata Tech Park',
        date: inTwoWeeks,
        time: '09:20',
        availableSeats: 2,
        baseFare: 60,
        surgeFactor: 1.1,
        finalFarePerSeat: 80,
        distanceKm: 14,
        isMicroTrip: false,
        routeDescription: 'Repeat office shuttle',
        vehicleType: 'Tata Nexon EV',
        isEvRide: true
      }
    ];
    
    const createdRides = await Ride.insertMany(rides);
    console.log(`✅ Created ${createdRides.length} rides`);
    
    // Create some sample bookings
    const bookings = [
      {
        ride: createdRides[0]._id,
        rider: createdUsers[3]._id, // Sneha books Rajesh's ride
        seatsBooked: 1,
        totalFare: 79,
        status: 'confirmed',
        reliabilitySnapshot: 4.8,
        message: 'Hi! I also work at Google, let\'s share this ride!'
      },
      {
        ride: createdRides[1]._id,
        rider: createdUsers[5]._id, // Anita books Priya's ride
        seatsBooked: 1,
        totalFare: 89,
        status: 'pending',
        reliabilitySnapshot: 4.9,
        message: 'Same workplace! Looking forward to the ride.'
      },
      {
        ride: createdRides[0]._id,
        rider: createdUsers[4]._id, // Vikram books Rajesh's ride
        seatsBooked: 1,
        totalFare: 79,
        status: 'confirmed',
        reliabilitySnapshot: 4.8
      },
      {
        ride: createdRides[9]._id,
        rider: createdUsers[7]._id, // Deepa books Meera's metro drop
        seatsBooked: 1,
        totalFare: 60,
        status: 'confirmed',
        reliabilitySnapshot: 4.7,
        message: 'Morning metro drop works great for me.'
      },
      {
        ride: createdRides[11]._id,
        rider: createdUsers[12]._id, // Sameer books Mohan's commute
        seatsBooked: 1,
        totalFare: 68,
        status: 'pending',
        reliabilitySnapshot: 4.1,
        message: 'Can join from Hebbal junction en route.'
      },
      {
        ride: createdRides[13]._id,
        rider: createdUsers[14]._id, // Rahul books Lavanya's ride
        seatsBooked: 1,
        totalFare: 55,
        status: 'confirmed',
        reliabilitySnapshot: 4.0,
        message: 'Heading to coworking in Indiranagar.'
      }
    ];
    
    const createdBookings = await Booking.insertMany(bookings);
    console.log(`✅ Created ${createdBookings.length} bookings`);
    
    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Sample Login Credentials:');
    console.log('All users have password: password123');
    console.log('\nDriver Accounts:');
    console.log('  - rajesh@example.com (EV Driver, Super Green)');
    console.log('  - priya@example.com (EV Driver, Super Green)');
    console.log('  - amit@example.com (Petrol Driver)');
    console.log('  - vikram@example.com (CNG Driver)');
    console.log('  - karan@example.com (EV Driver, Super Green)');
    console.log('  - mohan@example.com (CNG Driver)');
    console.log('  - ritu@example.com (Driver/Both)');
    console.log('  - arjun@example.com (Driver)');
    console.log('  - meera@example.com (Driver/Both, Super Green)');
    console.log('  - lavanya@example.com (Driver)');
    console.log('\nRider Accounts:');
    console.log('  - sneha@example.com');
    console.log('  - anita@example.com');
    console.log('  - deepa@example.com');
    console.log('  - sameer@example.com');
    console.log('  - rahul@example.com');
    console.log('\n✨ Your PoolUp platform is now ready with sample data!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedData();




