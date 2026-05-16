const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
    maxlength: 200
  },
  cat: {
    type: String,
    enum: ['irrigation','fertilizer','pestspray','harvesting','soiltest','custom'],
    default: 'custom'
  },
  priority: {
    type: String,
    enum: ['high','medium','low'],
    default: 'medium'
  },
  dueDate: {
    type: String, // stored as YYYY-MM-DD string
    default: null
  },
  xp: {
    type: Number,
    default: 25,
    min: 5,
    max: 500
  },
  note: {
    type: String,
    trim: true,
    maxlength: 500,
    default: ''
  },
  done: {
    type: Boolean,
    default: false
  },
  doneAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Index for fast user task queries
taskSchema.index({ user: 1, done: 1 });
taskSchema.index({ user: 1, dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);
