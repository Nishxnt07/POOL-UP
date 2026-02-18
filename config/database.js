const mongoose = require('mongoose');

const getMongoURI = () => {
  const uri =
    process.env.MONGODB_URI ||
    process.env.ATLAS_URI ||
    process.env.MONGO_URL ||
    process.env.DATABASE_URL;

  if (!uri) {
    console.warn(
      'No MongoDB connection string found in environment. Falling back to local mongodb://127.0.0.1:27017/poolup'
    );
    return 'mongodb://127.0.0.1:27017/poolup';
  }

  return uri;
};

const connectDB = async () => {
  const mongoURI = getMongoURI();

  try {
    const conn = await mongoose.connect(mongoURI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);

    // In production (e.g. Render), fail fast so the platform can restart the service.
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }
};

module.exports = connectDB;

