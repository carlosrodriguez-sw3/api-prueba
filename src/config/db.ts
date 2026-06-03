import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI environment variable is required");
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Mongo connected");
  } catch (error) {
    console.error(
      "Mongo connection error:",
      error instanceof Error ? error.message : error,
    );
    throw error;
  }
};

export default connectDB;
