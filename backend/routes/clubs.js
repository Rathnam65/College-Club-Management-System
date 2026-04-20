// routes/clubs.js — Club CRUD Routes
const express = require('express');
const router = express.Router();
const Club = require('../models/Club');
const User = require('../models/User');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ── GET /api/clubs — Public: get all clubs ───────────────────
router.get('/', async (req, res) => {
  try {
    const clubs = await Club.find().sort({ createdAt: -1 });
    res.json(clubs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/clubs/:id — Public: get single club ─────────────
router.get('/:id', async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found.' });

    // Also fetch the club admin for this club
    const admin = await User.findOne({ club: club._id, role: 'clubadmin' }).select('name email');
    res.json({ ...club.toObject(), admin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/clubs — Superadmin: create club ────────────────
router.post(
  '/',
  protect,
  restrictTo('superadmin'),
  upload.single('logo'),
  async (req, res) => {
    try {
      const { name, department, description, president, contact, email } = req.body;

      const club = await Club.create({
        name,
        department,
        description,
        president,
        contact,
        email,
        logo: req.file ? req.file.filename : null,
      });

      res.status(201).json(club);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// ── PUT /api/clubs/:id — Superadmin or Club Admin: update club ─
router.put(
  '/:id',
  protect,
  upload.single('logo'),
  async (req, res) => {
    try {
      const club = await Club.findById(req.params.id);
      if (!club) return res.status(404).json({ message: 'Club not found.' });

      // Club admin can only update their own club
      if (
        req.user.role === 'clubadmin' &&
        (!req.user.club || req.user.club._id.toString() !== club._id.toString())
      ) {
        return res.status(403).json({ message: 'You can only update your own club.' });
      }

      const updates = { ...req.body };
      if (req.file) updates.logo = req.file.filename;

      const updated = await Club.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      });

      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// ── DELETE /api/clubs/:id — Superadmin: delete club ──────────
router.delete('/:id', protect, restrictTo('superadmin'), async (req, res) => {
  try {
    await Club.findByIdAndDelete(req.params.id);
    res.json({ message: 'Club deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/clubs/:id/assign-admin — Assign club admin ──────
router.post(
  '/:id/assign-admin',
  protect,
  restrictTo('superadmin'),
  async (req, res) => {
    try {
      const { userId } = req.body;
      const club = await Club.findById(req.params.id);
      if (!club) return res.status(404).json({ message: 'Club not found.' });

      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: 'User not found.' });
      if (user.role !== 'clubadmin') {
        return res.status(400).json({ message: 'User must have clubadmin role.' });
      }

      user.club = club._id;
      await user.save();

      res.json({ message: `${user.name} assigned as admin for ${club.name}.` });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;
