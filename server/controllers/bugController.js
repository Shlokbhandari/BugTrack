import Bug from '../models/Bug.js';

export async function createBug(req, res) {
  const bug = await Bug.create(req.body);
  res.status(201).json(bug);
}

export async function listBugs(req, res) {
  const bugs = await Bug.find().sort({ createdAt: -1, _id: -1 });
  res.json(bugs);
}

export async function getBug(req, res) {
  const bug = await Bug.findById(req.params.id).orFail();
  res.json(bug);
}

export async function updateBug(req, res) {
  const bug = await Bug.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { runValidators: true, returnDocument: 'after' }
  ).orFail();
  res.json(bug);
}

export async function deleteBug(req, res) {
  await Bug.findByIdAndDelete(req.params.id).orFail();
  res.status(204).end();
}
