const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/pizza-delivery';
    
    // Set connection timeout short for initial attempt
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500,
    });
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[Database] Local MongoDB connection failed (${error.message}). Starting In-Memory MongoDB Server...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      const conn = await mongoose.connect(memoryUri);
      console.log(`[Database] MongoDB Memory Server Connected: ${conn.connection.host}`);
    } catch (memError) {
      console.error(`[Database] Failed to start MongoDB Memory Server: ${memError.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
