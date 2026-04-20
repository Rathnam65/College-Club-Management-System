// routes/events.js — Event CRUD Routes
const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ── GET /api/events — Public: get approved events ────────────
router.get('/', async (req, res) => {
  try {
    const filter = {};

    // If not authenticated or visitor → only approved events
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      filter.status = 'approved';
    }

    const events = await Event.find(filter)
      .populate('club', 'name logo department')
      .sort({ date: -1 });

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/events/all — Admin: get all events with status ──
router.get('/all', protect, async (req, res) => {
  try {
    const filter = {};

    // Club admin sees only their club's events
    if (req.user.role === 'clubadmin' && req.user.club) {
      filter.club = req.user.club._id || req.user.club;
    }

    const events = await Event.find(filter)
      .populate('club', 'name logo department')
      .sort({ createdAt: -1 });

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/events/:id — Public: single event ───────────────
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('club', 'name logo department');
    if (!event) return res.status(404).json({ message: 'Event not found.' });
    res.json(event);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/events — Club Admin: create event ──────────────
router.post(
  '/',
  protect,
  upload.single('image'),
  async (req, res) => {
    try {
      const { title, date, description, link, venue } = req.body;

      // Determine club
      let clubId = req.body.club;
      if (req.user.role === 'clubadmin') {
        clubId = req.user.club?._id || req.user.club;
      }

      if (!clubId) {
        return res.status(400).json({ message: 'Club is required.' });
      }

      const event = await Event.create({
        title,
        club: clubId,
        date,
        description,
        link,
        venue,
        image: req.file ? req.file.filename : null,
        status: 'pending', // Always starts as pending
      });

      await event.populate('club', 'name logo department');
      res.status(201).json(event);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// ── PUT /api/events/:id/status — Superadmin: approve/reject ──
router.put(
  '/:id/status',
  protect,
  restrictTo('superadmin'),
  async (req, res) => {
    try {
      const { status } = req.body;
      if (!['approved', 'rejected', 'pending'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status value.' });
      }

      const event = await Event.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true }
      ).populate('club', 'name');

      if (!event) return res.status(404).json({ message: 'Event not found.' });
      res.json(event);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// ── PUT /api/events/:id — Update event ───────────────────────
router.put('/:id', protect, upload.single('image'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    // Club admin can only update their club's events
    if (
      req.user.role === 'clubadmin' &&
      event.club.toString() !== (req.user.club?._id || req.user.club)?.toString()
    ) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    const updates = { ...req.body };
    if (req.file) updates.image = req.file.filename;
    // Reset to pending if club admin edits
    if (req.user.role === 'clubadmin') updates.status = 'pending';

    const updated = await Event.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate('club', 'name logo');

    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ── DELETE /api/events/:id ────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found.' });

    if (
      req.user.role === 'clubadmin' &&
      event.club.toString() !== (req.user.club?._id || req.user.club)?.toString()
    ) {
      return res.status(403).json({ message: 'Access denied.' });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
