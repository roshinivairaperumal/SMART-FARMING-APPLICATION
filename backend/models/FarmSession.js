// models/FarmSession.js
const mongoose = require('mongoose');

const FarmSessionSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  crop:         { type: String, default: '' },
  phase:        { type: String, default: 'vegetative' },
  area:         { type: Number, default: 2 },
  district:     { type: String, default: 'Tiruppur' },
  exp:          { type: String, enum: ['beginner','intermediate','expert'], default: 'beginner' },
  lang:         { type: String, enum: ['en','ta','hi'], default: 'en' },
  score:        { type: Number, default: 0 },
  streak:       { type: Number, default: 0 },
  currentYield: { type: Number, default: 0 },
  baseYield:    { type: Number, default: 0 },
  tasksDone:    { type: Number, default: 0 },
  tasksTotal:   { type: Number, default: 0 },
  lastActive:   { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('FarmSession', FarmSessionSchema);


// ─────────────────────────────────────────────
// models/SOSLog.js  (paste into its own file)
// ─────────────────────────────────────────────
/*
const mongoose = require('mongoose');

const SOSLogSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problem:   { type: String, required: true },
  crop:      { type: String, default: 'unknown' },
  response:  { type: String, default: '' },
  lang:      { type: String, enum: ['en','ta','hi'], default: 'en' }
}, { timestamps: true });

module.exports = mongoose.model('SOSLog', SOSLogSchema);
*/