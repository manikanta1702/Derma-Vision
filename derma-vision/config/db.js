const mongoose = require("mongoose");

let connectionPromise = null;

const connectDB = () => {
  const uri = process.env.MONGO_URI || process.env.MONGO_URL;
  if (!uri) {
    console.warn(`[WARNING] MONGO_URI is not defined in environment. Express server will run in offline mock data mode.`);
    return Promise.resolve(null);
  }

  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose.connection);
  }

  if (!connectionPromise) {
    mongoose.set("bufferCommands", false);
    connectionPromise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000
    }).then((connection) => {
      console.log(`MongoDB Connected: ${connection.connection.host}`);
      return connection;
    }).catch((error) => {
      console.error(`MongoDB Connection Error: ${error.message}`);
      console.warn(`[WARNING] Failed to connect to MongoDB. Continuing server execution in offline mock data mode.`);
      connectionPromise = null;
      throw error;
    });
  }

  return connectionPromise;
};

const ensureDBConnected = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGO_URL;
  if (!uri) {
    throw new Error("MongoDB is not configured. Set MONGO_URL in the backend .env file.");
  }
  await connectDB();
};

module.exports = connectDB;
module.exports.ensureDBConnected = ensureDBConnected;
module.exports.isDBConnected = () => mongoose.connection.readyState === 1;