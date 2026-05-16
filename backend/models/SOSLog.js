// models/SOSLog.js
const mongoose = require('mongoose');

const SOSLogSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problem:   { type: String, required: true },
  crop:      { type: String, default: 'unknown' },
  response:  { type: String, default: '' },
  lang:      { type: String, enum: ['en','ta','hi'], default: 'en' }
}, { timestamps: true });

module.exports = mongoose.model('SOSLog', SOSLogSchema);