const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // ── existing fields (keep exactly as they are) ──
  name:           { type: String, required: true },
  email:          { type: String, required: true, unique: true },
  password:       { type: String, required: true, select: false },
  role:           { type: String, enum: ['user', 'admin'], default: 'user' },
  language:       { type: String, default: 'ta' }, // changed default to 'ta'
  roverConnected: { type: Boolean, default: false },
  roverId:        String,
  isActive:       { type: Boolean, default: true },
  createdAt:      { type: Date, default: Date.now },

  // ── NEW fields for community app ──
  phone:    { type: String, default: '' },
  crops:    { type: [String], default: [] },    // ['paddy','mango']
  village:  { type: String, default: '' },
  district: { type: String, default: '' },
  state:    { type: String, default: '' },
  location: {
    type:        { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] } // [lng, lat]
  },
  communityToken: { type: String, default: '' }, // token for mobile app
});

// 2dsphere index for GPS nearby search
userSchema.index({ location: '2dsphere' });

// keep your existing password hooks exactly as they are
userSchema.pre('save', function() {
  if (!this.isModified('password')) return;
  const salt = bcrypt.genSaltSync(10);
  this.password = bcrypt.hashSync(this.password, salt);
});

userSchema.methods.comparePassword = function(enteredPassword) {
  return bcrypt.compareSync(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);