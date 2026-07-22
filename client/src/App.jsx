import { useState } from 'react';
import GameContainer from './components/GameContainer';
import Leaderboard from './components/Leaderboard';

/**
 * App.jsx — Top-level routing between screens.
 * Screens: 'menu' | 'game'
 *
 * The main menu shows an animated balloon background, game title,
 * and buttons to start or view the leaderboard.
 */
export default function App() {
  const [screen, setScreen]        = useState('menu'); // 'menu' | 'game'
  const [showBoard, setShowBoard]  = useState(false);

  // Decorative balloons for the menu background
  const bgBalloons = Array.from({ length: 10 }, (_, i) => ({
    id: i,
    left: `${Math.random() * 90 + 5}%`,
    width: `${Math.random() * 40 + 30}px`,
    height:  `${Math.random() * 50 + 40}px`,
    color: ['#7c3aed','#f59e0b','#ef4444','#22c55e','#3b82f6','#ec4899'][i % 6],
    duration: `${Math.random() * 8 + 6}s`,
    delay:    `${Math.random() * 5}s`,
  }));

  if (screen === 'game') {
    return (
      <div className="app-shell">
        <GameContainer onBackToMenu={() => setScreen('menu')} />
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Floating balloon background */}
      <div className="balloon-bg">
        {bgBalloons.map(b => (
          <div
            key={b.id}
            className="b"
            style={{
              left: b.left,
              width: b.width,
              height: b.height,
              background: b.color,
              animationDuration: b.duration,
              animationDelay: b.delay,
            }}
          />
        ))}
      </div>

      {/* Main menu — sits on top of bg with z-index from CSS */}
      <div className="menu-screen">
        <div className={`menu-container ${showBoard ? 'has-board' : ''}`}>
          {/* Main Hero Card */}
          <div className="menu-hero">
            <h1 className="menu-title">Balloon<br />Shooter</h1>
            <p className="menu-subtitle">Pop as many as you can in 60 seconds</p>

            <div className="menu-buttons">
              <button
                className="btn btn-primary btn-play-lg"
                onClick={() => { setScreen('game'); setShowBoard(false); }}
              >
                ▶ Play Game
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setShowBoard(v => !v)}
              >
                🏆 {showBoard ? 'Hide' : 'View'} Leaderboard
              </button>
            </div>
          </div>

          {/* Side Leaderboard Panel */}
          {showBoard && (
            <div className="menu-board-wrapper">
              <Leaderboard autoFetch={true} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
