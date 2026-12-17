import { Router } from 'express';
import mongoose from 'mongoose';
import {
  createBug, listBugs, getBug, updateBug, deleteBug,
} from '../controllers/bugController.js';

const router = Router();
const fields = ['title', 'description', 'priority', 'status'];

function validateBody(req, res, next) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) {
    return res.status(400).json({ error: 'Provide a nonempty bug object' });
  }

  // Check types before Mongoose can convert numbers or booleans to strings.
  for (const [key, value] of Object.entries(body)) {
    if (!fields.includes(key) || typeof value !== 'string') {
      return res.status(400).json({ error: 'Unknown field or invalid field type' });
    }
  }
  next();
}

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ error: 'Invalid bug ID' });
  }
  next();
});

router.route('/').get(listBugs).post(validateBody, createBug);
router.route('/:id').get(getBug).patch(validateBody, updateBug).delete(deleteBug);

export default router;
