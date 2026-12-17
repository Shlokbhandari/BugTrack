import mongoose from 'mongoose';

export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  if (error instanceof mongoose.Error.DocumentNotFoundError) {
    return res.status(404).json({ error: 'Bug not found' });
  }
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ error: 'Invalid bug fields' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(400).json({ error: 'Invalid request' });
  }
  res.status(500).json({ error: 'Internal server error' });
}
