const express = require('express');
const router = express.Router();
const { submitScore, getTopScores } = require('../controllers/scoreController');
const { protect } = require('../middleware/authMiddleware');

// POST /api/scores — submit a new score
router.post('/', protect, submitScore);

// GET /api/scores/top?limit=10 — fetch top scores
router.get('/top', getTopScores);

module.exports = router;
