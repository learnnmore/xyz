import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from "dns";

dotenv.config();

// Fix for Windows DNS resolving SRV records (ECONNREFUSED on mongodb+srv://)
try {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
} catch (e) {
  // Ignore if platform restriction
}

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/bgt-people";
  try {
    const conn = await mongoose.connect(uri);
    console.log(`Database is connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Primary connection to ${uri} failed: ${error.message}`);
    // If remote Atlas cluster failed/unavailable, fall back to local MongoDB
    if (uri.startsWith("mongodb+srv://")) {
      try {
        console.log("Attempting fallback to local MongoDB (mongodb://127.0.0.1:27017/bgt-people)...");
        const fallback = await mongoose.connect("mongodb://127.0.0.1:27017/bgt-people");
        console.log(`Fallback connected to local database: ${fallback.connection.host}`);
        return;
      } catch (fallbackErr) {
        console.error(`Local fallback also failed: ${fallbackErr.message}`);
      }
    }
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};
