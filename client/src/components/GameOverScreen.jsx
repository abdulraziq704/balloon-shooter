import { useState, useEffect } from 'react';
import { submitScore } from '../api/scoreApi';
import Leaderboard from './Leaderboard';
import AuthModal from './AuthModal';

export default function GameOverScreen({ score, onRestart, onBack }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ msg: '', type: '' });
  const [showBoard, setShowBoard] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  
  const [username, setUsername] = useState('');

  useEffect(() => {
    const savedName = localStorage.getItem('username');
    if (savedName) setUsername(savedName);
  }, []);

  const handleScoreSubmit = async () => {
    setSubmitting(true);
    setFeedback({ msg: '', type: '' });

    try {
      await submitScore(score);
      setFeedback({ msg: '✅ Score submitted!', type: 'success' });
      setSubmitted(true);
      setShowBoard(true);
    } catch (err) {
      if (err.response?.status === 401) {
        // Token expired or invalid
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        setUsername('');
        setShowAuth(true);
      }
      const msg = err.response?.data?.message || 'Failed to submit score. Try again.';
      setFeedback({ msg: `❌ ${msg}`, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const onAuthSuccess = async (newUsername) => {
    setUsername(newUsername);
    setShowAuth(false);
    // Auto submit now that they're logged in
    await handleScoreSubmit();
  };

  return (
    <div className="gameover-overlay">
      {showAuth && (
        <AuthModal 
          onSuccess={onAuthSuccess} 
          onClose={() => setShowAuth(false)} 
        />
      )}
      
      <div className="gameover-card">
        <h1>Game Over</h1>
        <div className="gameover-score">{score}</div>
        <p style={{ color: 'var(--color-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
          balloons popped
        </p>

        {!submitted ? (
          <div className="score-form" style={{ marginBottom: '24px' }}>
            {username ? (
              <button
                type="button"
                className="btn btn-accent"
                onClick={handleScoreSubmit}
                disabled={submitting}
              >
                {submitting ? 'Submitting…' : `🏆 Submit Score as ${username}`}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-white-glow"
                onClick={() => setShowAuth(true)}
              >
                🔐 Login / Signup to Submit Score
              </button>
            )}
            {feedback.msg && <p className={`submit-feedback ${feedback.type}`}>{feedback.msg}</p>}
          </div>
        ) : (
          <p className="submit-feedback success" style={{ marginBottom: '16px' }}>
            {feedback.msg}
          </p>
        )}

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
          <button className="btn btn-primary" onClick={onRestart}>
            🔄 Play Again
          </button>
          <button className="btn btn-secondary" onClick={onBack}>
            🏠 Menu
          </button>
          {!showBoard && (
            <button className="btn btn-secondary" onClick={() => setShowBoard(true)}>
              📋 Leaderboard
            </button>
          )}
        </div>

        {showBoard && <Leaderboard compact={true} autoFetch={true} />}
      </div>
    </div>
  );
}
