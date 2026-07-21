const mongoose = require('mongoose');

/**
 * Score schema — stores player name, score value, and timestamp.
 * maxlength on name keeps leaderboard entries clean.
 */
const scoreSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Player name is required'],
    trim: true,
    maxlength: [20, 'Name must be 20 characters or fewer'],
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Score', scoreSchema);
