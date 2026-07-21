import { useEffect, useState } from 'react';
import { getTopScores } from '../api/scoreApi';

/**
 * Leaderboard component.
 * Fetches top 10 scores from the backend on mount.
 * Shown in the GameOver overlay and optionally on the main menu.
 *
 * @param {boolean} autoFetch - Whether to fetch on mount (default true)
 * @param {boolean} compact   - Show compact version (no heading) for embeds
 */
export default function Leaderboard({ autoFetch = true, compact = false }) {
  const [scores,  setScores]  = useState([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  useEffect(() => {
    if (!autoFetch) return;
    fetchScores();
  }, [autoFetch]);

  const fetchScores = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getTopScores(10);
      setScores(data);
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
      setError('Could not load leaderboard. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="leaderboard">
      {!compact && <h2>🏆 Top Scores</h2>}

      {loading && <p className="leaderboard-loading">Loading scores…</p>}

      {error && (
        <p className="leaderboard-error">⚠️ {error}</p>
      )}

      {!loading && !error && scores.length === 0 && (
        <p className="leaderboard-loading">No scores yet. Be the first!</p>
      )}

      {!loading && !error && scores.length > 0 && (
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {scores.map((entry, i) => (
              <tr key={entry._id || i}>
                <td>{i + 1}</td>
                <td>{entry.name}</td>
                <td>{entry.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
