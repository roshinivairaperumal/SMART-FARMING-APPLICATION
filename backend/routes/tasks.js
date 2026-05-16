const express  = require('express');
const router   = express.Router();
const mongoose = require('mongoose');
const Task     = require('../models/Task');
const User     = require('../models/User');
const jwt      = require('jsonwebtoken');

// ── AUTH MIDDLEWARE ──────────────────────────────────────
const protect = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success:false, message:'No token provided' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'farmhub_secret');
    req.userId = decoded.id || decoded._id || decoded.userId;
    next();
  } catch(e) {
    return res.status(401).json({ success:false, message:'Invalid token' });
  }
};

// ── XP / LEVEL HELPERS ───────────────────────────────────
const XP_PER_LEVEL = [0,100,250,500,1000,2000,5000];

function getLevel(xp) {
  for (let i = XP_PER_LEVEL.length - 1; i >= 0; i--)
    if (xp >= XP_PER_LEVEL[i]) return i;
  return 0;
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

// ── BADGE DEFINITIONS ────────────────────────────────────
const BADGES = [
  { id:'first_task',   req: s => s.totalDone >= 1 },
  { id:'water_master', req: s => (s.catDone?.irrigation||0) >= 5 },
  { id:'harvest_hero', req: s => (s.catDone?.harvesting||0) >= 3 },
  { id:'streak_7',     req: s => s.streak >= 7 },
  { id:'xp_500',       req: s => s.totalXP >= 500 },
  { id:'pest_pro',     req: s => (s.catDone?.pestspray||0) >= 3 },
  { id:'soil_sage',    req: s => (s.catDone?.soiltest||0) >= 3 },
  { id:'century',      req: s => s.totalDone >= 100 },
  { id:'streak_30',    req: s => s.streak >= 30 },
];

// ── GET PLAYER STATS (stored in User or separate collection) ──
// We store gamification stats in a simple JSON field on User
// If User model doesn't have gameStats, we use a fallback in-memory + localStorage approach
async function getStats(userId) {
  // Try to get from DB — use a simple separate collection via mongoose
  let StatsModel;
  try {
    StatsModel = mongoose.model('TaskStats');
  } catch {
    const statsSchema = new mongoose.Schema({
      user:        { type: mongoose.Schema.Types.ObjectId, ref:'User', unique:true },
      totalXP:     { type:Number, default:0 },
      totalDone:   { type:Number, default:0 },
      streak:      { type:Number, default:0 },
      lastDate:    { type:String, default:'' },
      todayXP:     { type:Number, default:0 },
      todayDate:   { type:String, default:'' },
      catDone:     { type:Object, default:{irrigation:0,fertilizer:0,pestspray:0,harvesting:0,soiltest:0,custom:0} },
      earnedBadges:{ type:[String], default:[] },
    }, { timestamps:true });
    StatsModel = mongoose.model('TaskStats', statsSchema);
  }
  let stats = await StatsModel.findOne({ user: userId });
  if (!stats) {
    stats = await StatsModel.create({ user: userId });
  }
  return { stats, StatsModel };
}

// ─────────────────────────────────────────────────────────
// GET /api/tasks — get all tasks for user
// ─────────────────────────────────────────────────────────
router.get('/', protect, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
    const { stats } = await getStats(req.userId);
    res.json({ success:true, tasks, stats });
  } catch(e) {
    res.status(500).json({ success:false, message:e.message });
  }
});

// ─────────────────────────────────────────────────────────
// POST /api/tasks — create new task
// ─────────────────────────────────────────────────────────
router.post('/', protect, async (req, res) => {
  try {
    const { title, cat, priority, dueDate, xp, note } = req.body;
    if (!title) return res.status(400).json({ success:false, message:'Title is required' });

    const task = await Task.create({
      user: req.userId,
      title, cat, priority, dueDate,
      xp: xp || 25,
      note: note || ''
    });

    res.status(201).json({ success:true, task });
  } catch(e) {
    res.status(500).json({ success:false, message:e.message });
  }
});

// ─────────────────────────────────────────────────────────
// PATCH /api/tasks/:id/toggle — complete or undo task
// ─────────────────────────────────────────────────────────
router.patch('/:id/toggle', protect, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ success:false, message:'Task not found' });

    const { stats, StatsModel } = await getStats(req.userId);
    const today = todayStr();
    let newBadges = [];

    if (!task.done) {
      // ── COMPLETE ──
      task.done   = true;
      task.doneAt = new Date();
      await task.save();

      // XP
      stats.totalXP   += task.xp;
      stats.totalDone += 1;

      // Today XP reset
      if (stats.todayDate !== today) { stats.todayXP = 0; stats.todayDate = today; }
      stats.todayXP += task.xp;

      // Category count
      if (!stats.catDone) stats.catDone = {};
      stats.catDone[task.cat] = (stats.catDone[task.cat] || 0) + 1;

      // Streak
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yestStr = yesterday.toISOString().split('T')[0];
      if (stats.lastDate !== today) {
        stats.streak = (stats.lastDate === yestStr) ? stats.streak + 1 : 1;
        stats.lastDate = today;
      }

      // Level before/after
      const prevLevel = getLevel(stats.totalXP - task.xp);
      const newLevel  = getLevel(stats.totalXP);
      const leveledUp = newLevel > prevLevel;

      // Check badges
      if (!stats.earnedBadges) stats.earnedBadges = [];
      BADGES.forEach(b => {
        if (!stats.earnedBadges.includes(b.id) && b.req(stats)) {
          stats.earnedBadges.push(b.id);
          newBadges.push(b.id);
        }
      });

      stats.markModified('catDone');
      stats.markModified('earnedBadges');
      await stats.save();

      return res.json({
        success:true, task, stats,
        xpGained:  task.xp,
        leveledUp, newLevel,
        newBadges,
        streakUpdated: true
      });

    } else {
      // ── UNDO ──
      task.done   = false;
      task.doneAt = null;
      await task.save();

      stats.totalXP   = Math.max(0, stats.totalXP - task.xp);
      stats.totalDone = Math.max(0, stats.totalDone - 1);
      stats.todayXP   = Math.max(0, (stats.todayXP||0) - task.xp);
      if (stats.catDone) stats.catDone[task.cat] = Math.max(0,(stats.catDone[task.cat]||0)-1);

      stats.markModified('catDone');
      await stats.save();

      return res.json({ success:true, task, stats, xpGained: -task.xp });
    }

  } catch(e) {
    res.status(500).json({ success:false, message:e.message });
  }
});

// ─────────────────────────────────────────────────────────
// PUT /api/tasks/:id — update task
// ─────────────────────────────────────────────────────────
router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: req.body },
      { new:true, runValidators:true }
    );
    if (!task) return res.status(404).json({ success:false, message:'Task not found' });
    res.json({ success:true, task });
  } catch(e) {
    res.status(500).json({ success:false, message:e.message });
  }
});

// ─────────────────────────────────────────────────────────
// DELETE /api/tasks/:id — delete task
// ─────────────────────────────────────────────────────────
router.delete('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ success:false, message:'Task not found' });
    res.json({ success:true, message:'Task deleted' });
  } catch(e) {
    res.status(500).json({ success:false, message:e.message });
  }
});

// ─────────────────────────────────────────────────────────
// GET /api/tasks/stats — get player stats only
// ─────────────────────────────────────────────────────────
router.get('/stats', protect, async (req, res) => {
  try {
    const { stats } = await getStats(req.userId);
    res.json({ success:true, stats });
  } catch(e) {
    res.status(500).json({ success:false, message:e.message });
  }
});

module.exports = router;
