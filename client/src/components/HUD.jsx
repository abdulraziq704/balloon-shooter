/**
 * HUD (Heads-Up Display)
 * Renders score and countdown timer as a React overlay on top of the Phaser canvas.
 * pointer-events: none (set in CSS .hud) so clicks still reach the canvas.
 *
 * Score and timeLeft are kept authoritative in MainScene (Phaser) and
 * synced here via event emission — no duplicate state sources.
 */
export default function HUD({ score, timeLeft }) {
  // Turn red and pulse when < 10 seconds left
  const timerClass = timeLeft <= 10 ? 'hud-stat hud-timer' : 'hud-stat';

  return (
    <div className="hud">
      <div className="hud-stat">
        🎈 Score: <span>{score}</span>
      </div>
      <div className={timerClass}>
        ⏱ Time: <span>{timeLeft}s</span>
      </div>
    </div>
  );
}
