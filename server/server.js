require('dotenv').config(); // Load .env variables before anything else

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const scoreRoutes = require('./routes/scoreRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// --- Trust Railway Reverse Proxy (REQUIRED for rate limiter to see real IPs) ---
app.set('trust proxy', 1);

// --- Connect to MongoDB ---
connectDB();

// --- Security Middleware ---
app.use(helmet()); // Set security headers
app.use(mongoSanitize()); // Prevent NoSQL Injection attacks

// General Rate Limiter (Prevent DDoS / Scraping)
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 150, // Limit each IP to 150 requests per window
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', generalLimiter);

// Auth Rate Limiter (Prevent Brute Force on Auth endpoints)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit each IP to 30 authentication attempts per window
  message: { message: 'Too many authentication attempts, please try again after 15 minutes' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/auth/', authLimiter);

// --- CORS Middleware ---
const allowedOrigins = [
  process.env.CORS_ORIGIN,      // e.g. https://balloon-shooter-eight.vercel.app
  'http://localhost:5173',       // Vite local dev
  'http://localhost:3000',
  'http://localhost:3001',
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, healthchecks)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1) return callback(null, true);
    callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json({ limit: '10kb' })); // Parse JSON request bodies with payload limit

// --- Health Check Route ---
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
  console.log(`Server running on port ${PORT} | NODE_ENV=${process.env.NODE_ENV || 'development'}`);
});

