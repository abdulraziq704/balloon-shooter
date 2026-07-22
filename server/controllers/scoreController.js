const Score = require('../models/Score');

/**
 * POST /api/scores
 * Protected route. Updates or saves player's high score to the database.
 * Username is securely extracted from the verified JWT (req.user.username).
 * Replaces duplicate entries by keeping only the player's highest score.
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

    const playerName = name.trim();
    
    // Search for an existing score record for this player (case-insensitive)
    const existingEntry = await Score.findOne({
      name: { $regex: new RegExp(`^${playerName}$`, 'i') }
    });

    let savedScore;
    if (existingEntry) {
      // Only update the database if the new score is higher than their previous high score
      if (score > existingEntry.score) {
        existingEntry.score = score;
        existingEntry.createdAt = new Date();
        savedScore = await existingEntry.save();
      } else {
        savedScore = existingEntry;
      }
    } else {
      savedScore = await Score.create({ name: playerName, score });
    }

    res.status(201).json(savedScore);
  } catch (error) {
    console.error('submitScore error:', error.message);
    res.status(500).json({ message: 'Server error while saving score.' });
  }
};

/**
 * GET /api/scores/top?limit=10
 * Returns top unique players sorted by highest score descending.
 */
const getTopScores = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    // Aggregation ensures each player appears ONCE with their highest score
    const scores = await Score.aggregate([
      {
        $group: {
          _id: { $toLower: "$name" },
          name: { $first: "$name" },
          score: { $max: "$score" },
          createdAt: { $first: "$createdAt" }
        }
      },
      { $sort: { score: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: 0,
          name: 1,
          score: 1,
          createdAt: 1
        }
      }
    ]);

    res.status(200).json(scores);
  } catch (error) {
    console.error('getTopScores error:', error.message);
    res.status(500).json({ message: 'Server error while fetching scores.' });
  }
};

module.exports = { submitScore, getTopScores };
