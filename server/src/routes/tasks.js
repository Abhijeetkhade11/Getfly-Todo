const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

/*
 * PRIVACY: every query below includes `owner: req.userId`, taken from the verified
 * JWT, never from the request body or URL. A task id that belongs to someone else
 * simply matches nothing and returns 404, so users can't view, edit, complete or
 * delete each other's tasks even if they guess an id.
 */

const UPCOMING_DAYS = 7;
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validId = (id) => mongoose.isValidObjectId(id);

function statusFilter(status, now = new Date()) {
  const soon = new Date(now.getTime() + UPCOMING_DAYS * 24 * 60 * 60 * 1000);
  switch (status) {
    case 'pending':
      return { completed: false };
    case 'completed':
      return { completed: true };
    case 'overdue':
      return { completed: false, dueDate: { $lt: now } };
    case 'upcoming':
      return { completed: false, dueDate: { $gte: now, $lte: soon } };
    default:
      return {};
  }
}

// Whitelist + validate editable fields (owner/completed can never be set from here)
function readTaskBody(body, { partial = false } = {}) {
  const out = {};
  const errors = [];

  if (!partial || body.title !== undefined) {
    const title = String(body.title ?? '').trim();
    if (!title) errors.push('Title is required');
    else if (title.length > 120) errors.push('Title must be 120 characters or fewer');
    out.title = title;
  }
  if (body.description !== undefined) {
    const d = String(body.description).trim();
    if (d.length > 2000) errors.push('Description must be 2000 characters or fewer');
    out.description = d;
  }
  if (body.priority !== undefined) {
    if (!['low', 'medium', 'high'].includes(body.priority)) errors.push('Priority must be low, medium or high');
    out.priority = body.priority;
  }
  if (body.dueDate !== undefined) {
    if (body.dueDate === null || body.dueDate === '') out.dueDate = null;
    else {
      const d = new Date(body.dueDate);
      if (Number.isNaN(d.getTime())) errors.push('Due date is not valid');
      out.dueDate = d;
    }
  }
  return { data: out, errors };
}

router.get('/', async (req, res, next) => {
  try {
    const { status, priority, q, sort = 'due' } = req.query;
    const filter = { owner: req.userId, ...statusFilter(status) };

    if (['low', 'medium', 'high'].includes(priority)) filter.priority = priority;
    if (q && String(q).trim()) {
      const rx = new RegExp(escapeRegex(String(q).trim().slice(0, 100)), 'i');
      filter.$or = [{ title: rx }, { description: rx }];
    }

    const tasks = await Task.find(filter).lean();
    const far = Number.MAX_SAFE_INTEGER;
    const due = (t) => (t.dueDate ? new Date(t.dueDate).getTime() : far);

    tasks.sort((a, b) => {
      if (sort === 'priority') return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || due(a) - due(b);
      if (sort === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      return due(a) - due(b) || new Date(b.createdAt) - new Date(a.createdAt); // soonest due first, no-date last
    });

    res.json({ tasks });
  } catch (err) {
    next(err);
  }
});

router.get('/stats', async (req, res, next) => {
  try {
    const owner = req.userId;
    const count = (status) => Task.countDocuments({ owner, ...statusFilter(status) });
    const [total, pending, completed, overdue, upcoming] = await Promise.all([
      count('all'), count('pending'), count('completed'), count('overdue'), count('upcoming'),
    ]);
    res.json({ total, pending, completed, overdue, upcoming });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { data, errors } = readTaskBody(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0] });
    const task = await Task.create({ ...data, owner: req.userId });
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Task not found' });
    const task = await Task.findOne({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Task not found' });
    const { data, errors } = readTaskBody(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ message: errors[0] });

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      { $set: data },
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

// Mark complete / reopen
router.patch('/:id/toggle', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Task not found' });
    const task = await Task.findOne({ _id: req.params.id, owner: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date() : null;
    await task.save();
    res.json({ task });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ message: 'Task not found' });
    const result = await Task.deleteOne({ _id: req.params.id, owner: req.userId });
    if (!result.deletedCount) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
