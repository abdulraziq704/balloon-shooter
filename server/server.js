require('dotenv').config(); // Load .env variables before anything else

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const scoreRoutes = require('./routes/scoreRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Connect to MongoDB ---
connectDB();

// --- Middleware ---
// Allow requests from the frontend origin (set CORS_ORIGIN in .env for production)
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*', // Use '*' for dev; restrict in production
  methods: ['GET', 'POST'],
}));
app.use(express.json()); // Parse JSON request bodies

// --- Health Check Route ---
// Useful to verify the server is alive (test with GET /api/ping)
app.get('/api/ping', (req, res) => {
  res.json({ message: 'Balloon Shooter API is running 🎈', timestamp: new Date().toISOString() });
});

// --- Routes ---
app.use('/api/scores', scoreRoutes);
app.use('/api/auth', authRoutes);

// --- 404 Catch-all ---
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

// --- Start Server ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
