// models/Circular.js
const mongoose = require('mongoose');

const circularSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['academic', 'sports', 'cultural', 'general', 'exam', 'holiday'],
      default: 'general',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    description: {
      type: String,
      default: '',
    },
    file: {
      type: String,        // filename stored in /uploads
      default: null,
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Circular', circularSchema);
