const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

// ── REGISTER ──
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, crops, village, district, state, language } = req.body;

    const user = await User.create({
      name,
      email,
      phone:    phone    || '',
      password,
      crops:    crops    ? crops.split(',').map(c => c.trim()) : [],
      village:  village  || '',
      district: district || '',
      state:    state    || '',
      language: language || 'ta',
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id:       user._id,
        name:     user.name,
        email:    user.email,
        phone:    user.phone,
        crops:    user.crops,
        district: user.district,
        language: user.language,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ── LOGIN ──
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    // generate community token using same generateToken
    const communityToken = generateToken(user._id);
    user.communityToken = communityToken;
    await user.save();

    res.json({
      success: true,
      token,
      communityToken,
      user: {
        id:       user._id,
        name:     user.name,
        email:    user.email,
        phone:    user.phone,
        role:     user.role,
        crops:    user.crops,
        district: user.district,
        state:    user.state,
        language: user.language,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ── COMMUNITY TOKEN (called separately if needed) ──
router.post('/community-token', async (req, res) => {
  const { userId } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const token = generateToken(user._id); // uses your existing generateToken
    user.communityToken = token;
    await user.save();

    res.json({
      token,
      user: {
        name:     user.name,
        phone:    user.phone,
        email:    user.email,
        crops:    user.crops,
        district: user.district,
        state:    user.state,
        language: user.language,
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;