import axios from 'axios';

/**
 * Base URL for API calls.
 * - In development: Vite proxy rewrites '/api' → 'http://localhost:5000/api'
 * - In production:  set VITE_API_URL in Vercel env vars pointing to your Render backend
 */
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';  // Fallback to proxy during local development

const api = axios.create({ baseURL: BASE_URL });

/**
 * Submit a player's score to the leaderboard.
 * @param {string} name  - Player name (max 20 chars)
 * @param {number} score - Integer score value
 * @returns {Promise} Axios response data
 */
export const submitScore = async (score) => {
  const token = localStorage.getItem('token');
  const { data } = await api.post('/scores', 
    { score },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return data;
};

/**
 * Fetch the top N scores from the server.
 * @param {number} limit - How many scores to fetch (default 10)
 * @returns {Promise<Array>} Array of score objects { name, score, createdAt }
 */
export const getTopScores = async (limit = 10) => {
  const { data } = await api.get(`/scores/top?limit=${limit}`);
  return data;
};
