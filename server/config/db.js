import mongoose from "mongoose";

// Connects to MongoDB using the address in .env
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MONGO_URI is missing. Add it to server/.env");
    process.exit(1);
  }
  await mongoose.connect(uri);
  console.log("MongoDB connected");
}
