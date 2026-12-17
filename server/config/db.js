import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error('Set MONGODB_URI in server/.env or the environment.');
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  } catch (error) {
    // Driver messages can contain credentials from the connection string.
    throw new Error(
      `MongoDB connection failed (${error.name}). Check MONGODB_URI and MongoDB availability.`
    );
  }
}
