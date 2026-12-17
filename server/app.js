import express from 'express';
import mongoose from 'mongoose';
import bugRoutes from './routes/bugRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.get('/api/health', (req, res) => {
  res.json({ success: true });
});

app.get('/api/health/db', (req, res) => {
  const connected = mongoose.connection.readyState === mongoose.STATES.connected;
  res.status(connected ? 200 : 503).json({ success: connected });
});

app.use('/api/bugs', express.json(), bugRoutes);
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
app.use(errorHandler);

export default app;
