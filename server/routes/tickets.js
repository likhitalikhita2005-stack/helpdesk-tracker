const express = require('express');
const mongoose = require('mongoose');
const Ticket = require('../models/Ticket');
const auth = require('../middleware/auth');

const router = express.Router();
const STATUSES = ['Open', 'In Progress', 'Resolved'];
const PRIORITIES = ['Low', 'Medium', 'High'];
router.use(auth);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const handleError = (err, res) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error' });
};

// Finds a ticket and checks the user may access it
const getAllowedTicket = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ message: 'Invalid ticket id' });
    return null;
  }
  const ticket = await Ticket.findById(req.params.id);
  if (!ticket) {
    res.status(404).json({ message: 'Ticket not found' });
    return null;
  }
  if (ticket.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
    res.status(403).json({ message: 'You cannot access this ticket' });
    return null;
  }
  return ticket;
};

// GET /api/tickets?status=&priority=&search=
router.get('/', async (req, res) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { createdBy: req.user.id };
        const { status, priority, search } = req.query;
    if (status !== undefined) {
      if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Invalid status filter' });
      filter.status = status;
    }
    if (priority !== undefined) {
      if (!PRIORITIES.includes(priority)) return res.status(400).json({ message: 'Invalid priority filter' });
      filter.priority = priority;
    }
    if (typeof search === 'string' && search) {
      filter.title = { $regex: escapeRegex(search), $options: 'i' };
    }

    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    handleError(err, res);
  }
});

// POST /api/tickets
router.post('/', async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    const ticket = await Ticket.create({
      title,
      description,
      category,
      priority,
      createdBy: req.user.id,
    });
    res.status(201).json(ticket);
  } catch (err) {
    handleError(err, res);
  }
});

// GET /api/tickets/:id
router.get('/:id', async (req, res) => {
  try {
    const ticket = await getAllowedTicket(req, res);
    if (ticket) res.json(ticket);
  } catch (err) {
    handleError(err, res);
  }
});

// PUT /api/tickets/:id
router.put('/:id', async (req, res) => {
  try {
    const ticket = await getAllowedTicket(req, res);
    if (!ticket) return;

    ['title', 'description', 'category', 'priority', 'status'].forEach((field) => {
      if (req.body[field] !== undefined) ticket[field] = req.body[field];
    });

    await ticket.save();
    res.json(ticket);
  } catch (err) {
    handleError(err, res);
  }
});

// DELETE /api/tickets/:id
router.delete('/:id', async (req, res) => {
  try {
    const ticket = await getAllowedTicket(req, res);
    if (!ticket) return;
    await ticket.deleteOne();
    res.json({ message: 'Ticket deleted' });
  } catch (err) {
    handleError(err, res);
  }
});

module.exports = router;