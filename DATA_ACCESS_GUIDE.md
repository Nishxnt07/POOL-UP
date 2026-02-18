# How to Access PoolUp Data

## 🌐 Method 1: Through the Web Application (Easiest)

### View Rides Data

1. **Homepage - Browse All Rides**
   - Go to: `http://localhost:3000`
   - You'll see upcoming rides on the homepage
   - Click "Find Rides" or go to `http://localhost:3000/rides/search`

2. **Search Rides**
   - URL: `http://localhost:3000/rides/search`
   - Use filters to find specific rides
   - See ride details, driver info, fares, etc.

3. **View Specific Ride Details**
   - Click on any ride card
   - See full details: fare breakdown, reliability score, social matches

### View User Data

1. **Login** to see user data:
   - Go to: `http://localhost:3000/auth/login`
   - Use sample credentials:
     - Email: `rajesh@example.com`
     - Password: `password123`

2. **Dashboard**
   - Driver Dashboard: `http://localhost:3000/dashboard/driver`
   - Rider Dashboard: `http://localhost:3000/dashboard/rider`
   - Shows: rides, bookings, stats, CO₂ savings

3. **My Bookings**
   - URL: `http://localhost:3000/bookings/my`
   - See all bookings for logged-in user

4. **Profile**
   - URL: `http://localhost:3000/profile`
   - View and edit user profile

---

## 💾 Method 2: Access MongoDB Database Directly

### Option A: Using MongoDB Compass (GUI - Recommended)

1. **Download MongoDB Compass**
   - Download from: https://www.mongodb.com/try/download/compass
   - Install it

2. **Connect to Database**
   - Connection String: `mongodb://localhost:27017`
   - Click "Connect"

3. **Navigate to PoolUp Database**
   - Database name: `poolup`
   - Collections:
     - `users` - All user data
     - `rides` - All rides
     - `bookings` - All bookings
     - `safetyevents` - Safety events

4. **Browse Collections**
   - Click on each collection to see documents
   - Use filters and search to find specific data

### Option B: Using MongoDB Shell (Command Line)

1. **Open Terminal/Command Prompt**

2. **Connect to MongoDB**
   ```bash
   mongo
   ```
   Or if using newer MongoDB version:
   ```bash
   mongosh
   ```

3. **Switch to PoolUp Database**
   ```javascript
   use poolup
   ```

4. **View Collections**
   ```javascript
   show collections
   ```

5. **Query Data**

   **View All Users:**
   ```javascript
   db.users.find().pretty()
   ```

   **View All Rides:**
   ```javascript
   db.rides.find().pretty()
   ```

   **View All Bookings:**
   ```javascript
   db.bookings.find().pretty()
   ```

   **Find Specific User:**
   ```javascript
   db.users.findOne({ email: "rajesh@example.com" })
   ```

   **Count Documents:**
   ```javascript
   db.users.countDocuments()
   db.rides.countDocuments()
   db.bookings.countDocuments()
   ```

---

## 📊 Method 3: Using Node.js Script (Custom Queries)

Create a script to query specific data:

```javascript
// query-data.js
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/database');
const User = require('./models/User');
const Ride = require('./models/Ride');
const Booking = require('./models/Booking');

connectDB();

async function queryData() {
  try {
    // Get all users
    const users = await User.find();
    console.log('Users:', users.length);
    users.forEach(u => console.log(`- ${u.name} (${u.email})`));
    
    // Get all rides
    const rides = await Ride.find().populate('driver', 'name email');
    console.log('\nRides:', rides.length);
    rides.forEach(r => {
      console.log(`- ${r.origin} → ${r.destination}`);
      console.log(`  Driver: ${r.driver.name}, Date: ${r.date}`);
    });
    
    // Get all bookings
    const bookings = await Booking.find().populate('ride').populate('rider', 'name');
    console.log('\nBookings:', bookings.length);
    bookings.forEach(b => {
      console.log(`- ${b.rider.name} booked ride from ${b.ride.origin}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

queryData();
```

Run it:
```bash
node query-data.js
```

---

## 🔍 Quick Access URLs

| Data Type | URL |
|-----------|-----|
| Homepage (All Rides) | http://localhost:3000 |
| Search Rides | http://localhost:3000/rides/search |
| Login | http://localhost:3000/auth/login |
| Driver Dashboard | http://localhost:3000/dashboard/driver |
| Rider Dashboard | http://localhost:3000/dashboard/rider |
| My Bookings | http://localhost:3000/bookings/my |
| Profile | http://localhost:3000/profile |
| Safety Dashboard | http://localhost:3000/admin/safety |

---

## 📝 Sample Login Credentials

All users have password: `password123`

| Email | Role | Details |
|-------|------|---------|
| rajesh@example.com | Driver/Rider | EV Driver, Super Green |
| priya@example.com | Driver/Rider | EV Driver, Super Green |
| amit@example.com | Driver | Petrol Driver |
| vikram@example.com | Driver | CNG Driver |
| sneha@example.com | Rider | Works at Google |
| anita@example.com | Rider | Works at Infosys |

---

## 🎯 Quick Check Commands

**Check if server is running:**
```bash
curl http://localhost:3000
```

**View MongoDB connection:**
```bash
# In MongoDB shell
mongosh
use poolup
db.stats()
```

**Count all data:**
```javascript
// In MongoDB shell
use poolup
db.users.countDocuments()
db.rides.countDocuments()
db.bookings.countDocuments()
```

---

## 💡 Tips

1. **Easiest way**: Use the web application at `http://localhost:3000`
2. **For database inspection**: Use MongoDB Compass (visual GUI)
3. **For custom queries**: Create Node.js scripts
4. **For quick checks**: Use MongoDB shell commands

Happy exploring! 🚀





