import mongoose from "mongoose";

const connectDb = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in backend/lab7/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000
    });
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    console.error("Atlas is rejecting the network/TLS connection.");
    console.error("Whitelist this public IP in Atlas Network Access:");
    console.error("117.55.241.164");
    console.error("If the IP is already allowed, verify the database username and password.");
    process.exit(1);
  }
};

export default connectDb;
