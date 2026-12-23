import mongoose from "mongoose";
import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI is missing from environment variables");
  }
  await mongoose.connect(mongoUri);
  console.log("MongoDB connected successfully");
};
export default connectDB;
