// routes/ai.js
const express = require('express');
const router  = express.Router();

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_URL     = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL   = 'llama-3.3-70b-versatile';

// ── flexible auth import (handles any export style) ──
let auth;
try {
  const authModule = require('../middleware/auth');
  auth = typeof authModule === 'function'
    ? authModule
    : authModule.protect || authModule.auth || authModule.verifyToken || authModule.default || null;
} catch (e) {
  auth = null;
}
const protect = auth || ((req, res, next) => next());

/* ─── shared Groq caller ─── */
async function groq(prompt, maxTokens = 2500) {
  const fetch = (await import('node-fetch')).default;
  if (!GROQ_API_KEY) throw new Error('GROQ_API_KEY not set in .env');
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: maxTokens,
      temperature: 0.72
    })
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message || 'Groq API error');
  return data.choices[0].message.content;
}

function parseJSON(raw) {
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

/* ══════════════════════════════════════════════
   POST /api/ai/generate-tasks
══════════════════════════════════════════════ */
router.post('/generate-tasks', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt required' });

    const raw = await groq(prompt, 3000);

    // try to extract JSON array even if wrapped in text
    const match = raw.match(/\[[\s\S]*\]/);
    if (!match) throw new Error('AI did not return a valid task list. Try again.');

    const tasks = JSON.parse(match[0]);
    if (!Array.isArray(tasks)) throw new Error('AI returned non-array response');

    res.json({ success: true, tasks });
  } catch (err) {
    console.error('generate-tasks error:', err.message);
    res.status(500).json({ error: err.message || 'Task generation failed' });
  }
});
/* ══════════════════════════════════════════════
   POST /api/ai/sos
══════════════════════════════════════════════ */
router.post('/sos', async (req, res) => {
  try {
    const { problem, crop, phase, district, exp, sosType, lang } = req.body;
    if (!problem) return res.status(400).json({ error: 'problem required' });
    const langMap = { en: 'English', ta: 'Tamil', hi: 'Hindi' };
    const langStr = langMap[lang] || 'English';
    const expMap  = {
      beginner:     'Respond in very simple language — this is a beginner farmer.',
      intermediate: 'Provide practical instructions with quantities.',
      expert:       'Be concise and technical.'
    };
    const prompt = `You are an expert Tamil Nadu agricultural doctor with 25+ years experience.
FARM: Crop=${crop || 'unknown'}, Phase=${phase || 'vegetative'}, District=${district || 'Tamil Nadu'}, Experience=${exp || 'beginner'}, Problem type=${sosType || 'general'}
PROBLEM REPORTED: "${problem}"
${expMap[exp] || expMap.intermediate}
Respond ENTIRELY in ${langStr}.
Provide:
1. DIAGNOSIS: What is causing this (2-3 sentences)
2. IMMEDIATE ACTION (next 24-48 hours): Exact steps with product names and quantities
3. RECOVERY: 3 specific follow-up tasks
4. YIELD IMPACT: Estimated loss if untreated vs treated
5. PREVENTION: How to avoid next season`;
    const response = await groq(prompt, 1500);
    res.json({ success: true, response });
  } catch (err) {
    console.error('sos error:', err.message);
    res.status(500).json({ error: err.message || 'SOS failed' });
  }
});

/* ══════════════════════════════════════════════
   POST /api/ai/sos-log
══════════════════════════════════════════════ */
router.post('/sos-log', protect, async (req, res) => {
  try {
    const { problem, crop, response, lang } = req.body;
    try {
      const SOSLog = require('../models/SOSLog');
      const log = new SOSLog({
        user:     req.user?.id || req.user?._id,
        problem,
        crop:     crop || 'unknown',
        response: response || '',
        lang:     lang || 'en'
      });
      await log.save();
    } catch (modelErr) {
      console.warn('SOSLog model not found — skipping save');
    }
    res.json({ success: true });
  } catch (err) {
    console.error('sos-log error:', err.message);
    res.status(500).json({ error: 'Failed to log SOS' });
  }
});

/* ══════════════════════════════════════════════
   POST /api/ai/farm-session
══════════════════════════════════════════════ */
router.post('/farm-session', protect, async (req, res) => {
  try {
    const { crop, phase, area, district, exp, lang, score, streak,
            currentYield, baseYield, tasksDone, tasksTotal } = req.body;
    try {
      const FarmSession = require('../models/FarmSession');
      const session = await FarmSession.findOneAndUpdate(
        { user: req.user?.id || req.user?._id },
        { $set: { crop, phase, area, district, exp, lang, score, streak,
                  currentYield, baseYield, tasksDone, tasksTotal, lastActive: new Date() } },
        { upsert: true, new: true }
      );
      return res.json({ success: true, session });
    } catch (modelErr) {
      console.warn('FarmSession model not found — skipping save');
      return res.json({ success: true, session: null });
    }
  } catch (err) {
    console.error('farm-session error:', err.message);
    res.status(500).json({ error: 'Failed to save session' });
  }
});

/* ══════════════════════════════════════════════
   GET /api/ai/farm-session
══════════════════════════════════════════════ */
router.get('/farm-session', protect, async (req, res) => {
  try {
    const FarmSession = require('../models/FarmSession');
    const session = await FarmSession.findOne({ user: req.user?.id || req.user?._id });
    res.json({ success: true, session: session || null });
  } catch (err) {
    res.json({ success: true, session: null });
  }
});

/* ══════════════════════════════════════════════
   GET /api/ai/sos-history
══════════════════════════════════════════════ */
router.get('/sos-history', protect, async (req, res) => {
  try {
    const SOSLog = require('../models/SOSLog');
    const logs = await SOSLog.find({ user: req.user?.id || req.user?._id })
      .sort({ createdAt: -1 }).limit(10);
    res.json({ success: true, logs });
  } catch (err) {
    res.json({ success: true, logs: [] });
  }
});

module.exports = router;