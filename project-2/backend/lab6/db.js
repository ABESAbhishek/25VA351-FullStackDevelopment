import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI is not set. User API will run; MongoDB test routes will return 503.");
    return false;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    console.log("Connected to MongoDB");
    return true;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.warn("User API will continue without MongoDB. Check MONGODB_URI and Atlas Network Access for database test routes.");
    return false;
  }
};

export default connectDB;
