import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';

const port = 5001;

async function failStartup(message) {
  console.error(message);
  process.exitCode = 1;
  await mongoose.disconnect();
}

try {
  await connectDB();
  console.log('MongoDB connected');

  app.listen(port, '127.0.0.1', (error) => {
    if (error) {
      return failStartup(`Cannot listen on port ${port} (${error.code}).`);
    }
    console.log(`BugTrack API listening on port ${port}`);
  });
} catch (error) {
  await failStartup(error.message);
}
