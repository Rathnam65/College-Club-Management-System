// routes/circulars.js — Circular CRUD Routes
const express = require('express');
const router = express.Router();
const Circular = require('../models/Circular');
const { protect, restrictTo } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ── GET /api/circulars — Public: get all active circulars ────
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const filter = { status: 'active' };
    if (category && category !== 'all') filter.category = category;

    const circulars = await Circular.find(filter).sort({ date: -1 });
    res.json(circulars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/circulars/all — Admin: all circulars ─────────────
router.get('/all', protect, restrictTo('superadmin'), async (req, res) => {
  try {
    const circulars = await Circular.find().sort({ createdAt: -1 });
    res.json(circulars);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── GET /api/circulars/:id ────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const circular = await Circular.findById(req.params.id);
    if (!circular) return res.status(404).json({ message: 'Circular not found.' });
    res.json(circular);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/circulars — Superadmin: create circular ────────
router.post(
  '/',
  protect,
  restrictTo('superadmin'),
  upload.single('file'),
  async (req, res) => {
    try {
      const { title, category, date, description, status } = req.body;

      const circular = await Circular.create({
        title,
        category: category || 'general',
        date: date || Date.now(),
        description,
        status: status || 'active',
        file: req.file ? req.file.filename : null,
      });

      res.status(201).json(circular);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// ── PUT /api/circulars/:id — Superadmin: update circular ─────
router.put(
  '/:id',
  protect,
  restrictTo('superadmin'),
  upload.single('file'),
  async (req, res) => {
    try {
      const updates = { ...req.body };
      if (req.file) updates.file = req.file.filename;

      const circular = await Circular.findByIdAndUpdate(req.params.id, updates, {
        new: true,
        runValidators: true,
      });

      if (!circular) return res.status(404).json({ message: 'Circular not found.' });
      res.json(circular);
    } catch (err) {
      res.status(400).json({ message: err.message });
    }
  }
);

// ── DELETE /api/circulars/:id — Superadmin: delete ───────────
router.delete('/:id', protect, restrictTo('superadmin'), async (req, res) => {
  try {
    await Circular.findByIdAndDelete(req.params.id);
    res.json({ message: 'Circular deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
