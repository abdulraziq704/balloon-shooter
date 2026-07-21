const Score = require('../models/Score');

/**
 * POST /api/scores
 * Protected route. Validates and saves a new score to the database.
 * Username is securely extracted from the verified JWT (req.user.username).
 * Basic anti-cheat: rejects scores > 500, non-integers, and negative values.
 */
const submitScore = async (req, res) => {
  try {
    const { score } = req.body;
    
    // Auth middleware attaches the verified user to req.user
    const name = req.user.username;

    // --- Validation / Anti-cheat ---
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ message: 'Valid player name is required.' });
    }
    if (score === undefined || score === null) {
      return res.status(400).json({ message: 'Score is required.' });
    }
    if (!Number.isInteger(score)) {
      return res.status(400).json({ message: 'Score must be an integer.' });
    }
    if (score < 0) {
      return res.status(400).json({ message: 'Score cannot be negative.' });
    }
    if (score > 500) {
      return res.status(400).json({ message: 'Score exceeds maximum allowed value.' });
    }

    const newScore = await Score.create({ name: name.trim(), score });
    res.status(201).json(newScore);
  } catch (error) {
    console.error('submitScore error:', error.message);
    res.status(500).json({ message: 'Server error while saving score.' });
  }
};

/**
 * GET /api/scores/top?limit=10
 * Returns the top N scores sorted by score descending.
 */
const getTopScores = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const scores = await Score.find()
      .sort({ score: -1 }) // Sort descending by score
      .limit(limit)
      .select('name score createdAt'); // Only return needed fields

    res.status(200).json(scores);
  } catch (error) {
    console.error('getTopScores error:', error.message);
    res.status(500).json({ message: 'Server error while fetching scores.' });
  }
};

module.exports = { submitScore, getTopScores };
