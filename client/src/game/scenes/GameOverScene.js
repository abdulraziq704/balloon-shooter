import Phaser from 'phaser';

/**
 * GameOverScene
 * Shown for ~1s after time runs out.
 * Its primary job: emit 'gameOver' so the React overlay (GameOverScreen)
 * can take over with the name-input form + leaderboard UI.
 */
export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  /** Receives `data` passed from scene.start('GameOverScene', { score }) */
  init(data) {
    this.finalScore = data.score ?? 0;
  }

  create() {
    const { width, height } = this.scale;

    // Dark blurred overlay drawn on the Phaser canvas side.
    // The real UI (score form, leaderboard) is handled by the React overlay.
    const overlay = this.add.rectangle(
      width / 2, height / 2, width, height, 0x0a0a18, 0.92
    );
    overlay.setDepth(10);

    // "TIME'S UP!" text centred in the upper portion
    this.add.text(width / 2, height * 0.38, "TIME'S UP!", {
      fontSize:        'clamp(32px, 5vw, 56px)',
      fontFamily:      'Orbitron, monospace',
      color:           '#a855f7',
      stroke:          '#000000',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(11);

    // Final score display
    this.add.text(width / 2, height * 0.50, `${this.finalScore}`, {
      fontSize:        'clamp(48px, 8vw, 80px)',
      fontFamily:      'Orbitron, monospace',
      color:           '#f59e0b',
      stroke:          '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(11);

    this.add.text(width / 2, height * 0.58, 'BALLOONS POPPED', {
      fontSize:   '16px',
      fontFamily: 'Orbitron, monospace',
      color:      '#64748b',
    }).setOrigin(0.5).setDepth(11);

    /**
     * Emit on BOTH the scene-level emitter and the game-level emitter.
     * GameContainer.jsx listens on game.events so it reliably receives
     * this even if the scene changes before React re-renders.
     */
    this.events.emit('gameOver', { score: this.finalScore });
    this.game.events.emit('gameOver', { score: this.finalScore });
  }
}
