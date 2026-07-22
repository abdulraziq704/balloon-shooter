import Phaser from 'phaser';
import Balloon from '../entities/Balloon';
import Arrow from '../entities/Arrow';
import { initAudio, playShootSound, playPopSound } from '../audio';

// ────────────────────────────────
// Game Constants
// ────────────────────────────────
const GAME_DURATION       = 60;    // Total game seconds
const SPAWN_INTERVAL_INIT = 1200;  // ms between spawns at start
const SPAWN_INTERVAL_MIN  = 350;   // Fastest possible spawn rate
const DIFFICULTY_INTERVAL = 15;    // Seconds between difficulty bumps

/**
 * ZONE LAYOUT (the key visual design):
 *
 *  y=0  ┌──────────────────────┐
 *       │                      │
 *       │   BALLOON ZONE (50%) │  ← Balloons float UP through here
 *       │                      │
 *  y=50%├──────────────────────┤  ← Dividing line
 *       │  ▓▓▓▓ GROUND ▓▓▓▓▓▓ │  ← Dark ground strip
 *       │                      │
 *       │  SHOOTER ZONE (50%)  │  ← Shooter lives here, NO balloons
 *       │                      │
 *  y=100└──────────────────────┘
 *
 * Balloons spawn at y = dividerY + 30 (just below the line) and
 * travel UPWARD. They are visible only inside the top half.
 * The shooter sits inside the bottom half, centered.
 */
export default class MainScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MainScene' });
  }

  // ── init: called each time the scene starts/restarts ──────────────
  init() {
    this.score          = 0;
    this.timeLeft       = GAME_DURATION;
    this.spawnInterval  = SPAWN_INTERVAL_INIT;
    this.difficultyTick = 0;
    this.speedTier      = 0;   // Increases every DIFFICULTY_INTERVAL seconds
    this.gameOver       = false;
  }

  // ── create: runs once when the scene first starts ─────────────────
  create() {
    const { width, height } = this.scale;

    // The Y position of the zone divider (50% from top)
    this.dividerY = height * 0.50;

    // ── Sky / Background ──────────────────────────────────────────
    // Top half: deep space gradient (drawn via graphics)
    this._drawBackground(width, height);

    // ── Ground Platform (bottom 50% visual fill) ──────────────────
    this._drawGroundZone(width, height);

    // ── Starfield (top half only) ─────────────────────────────────
    this._createStarfield(width, this.dividerY);

    // ── Shooter sprite ────────────────────────────────────────────
    // Shooter sits at center-x, 95% down the screen
    const shooterY = height * 0.95;
    this.shooter = this.physics.add.staticImage(width / 2, shooterY, 'shooter');
    // setOrigin(0.5, 1) → pivot at bottom-center, so rotation spins around base
    this.shooter.setOrigin(0.5, 1);
    this.shooter.setDepth(6);
    // Scale up the shooter to be more visible
    this.shooter.setScale(1.4);

    // ── Physics groups ────────────────────────────────────────────
    // Groups enable batch overlap/collision detection
    this.balloonsGroup = this.physics.add.group();
    this.arrowsGroup   = this.physics.add.group();

    // ── Balloon spawn timer ───────────────────────────────────────
    this._startSpawnTimer();

    // ── Second countdown ──────────────────────────────────────────
    this.time.addEvent({
      delay: 1000,
      callback: this._onSecondTick,
      callbackScope: this,
      loop: true,
    });

    // ── Collision: arrow ↔ balloon ────────────────────────────────
    /**
     * physics.add.overlap fires _onHit whenever any arrow sprite
     * overlaps any balloon sprite. Both objects are passed as args.
     */
    this.physics.add.overlap(
      this.arrowsGroup,
      this.balloonsGroup,
      this._onHit,   // handler
      null,          // process callback (null = always fire)
      this           // context so `this` inside _onHit = this scene
    );

    // ── Input ─────────────────────────────────────────────────────
    this.input.on('pointermove', this._aimShooter, this);
    this.input.on('pointerdown', this._fireArrow,  this);

    // Broadcast initial values so the React HUD shows 0/60 right away
    this.events.emit('scoreUpdate', 0);
    this.events.emit('timerUpdate', GAME_DURATION);
  }

  // ── update: called every frame (~60fps) ───────────────────────────
  update() {
    if (this.gameOver) return;
    // Delegate per-frame cleanup to each entity
    this.balloonsGroup.getChildren().forEach(b => b.active && b.update());
    this.arrowsGroup.getChildren().forEach(a => a.active && a.update());
  }

  // ═══════════════════════════════════════════════════════════════════
  // Private Helpers
  // ═══════════════════════════════════════════════════════════════════

  /**
   * Draws the two-tone background:
   *  - Top half: night-sky dark blue → darker blue
   *  - Bottom half: deep dark space (shooter zone)
   */
  /**
   * Draws full scenery background image ('scene.png') at depth 0.
   */
  _drawBackground(width, height) {
    const bg = this.add.image(width / 2, height / 2, 'main_roof');
    bg.setDisplaySize(width, height);
    bg.setDepth(0);
  }

  /**
   * Ground zone (no foreground overlay blocking balloons).
   */
  _drawGroundZone(width, height) {
    // scene.png renders behind all balloons (depth 0)
  }

  /** Starfield effect (disabled for crisp view of scene.png) */
  _createStarfield(width, maxY) {
  }

  /** (Re)starts the balloon spawn timer with the current spawnInterval */
  _startSpawnTimer() {
    if (this.spawnTimer) this.spawnTimer.destroy();
    this.spawnTimer = this.time.addEvent({
      delay: this.spawnInterval,
      callback: this._spawnBalloon,
      callbackScope: this,
      loop: true,
    });
  }

  /**
   * Spawns one Balloon at a random x position, starting just below the divider line.
   * Balloons fly UPWARD from y = dividerY + 30 so they appear rising from the horizon.
   */
  _spawnBalloon() {
    if (this.gameOver) return;
    const { width } = this.scale;
    // Random x avoiding the far edges (keep balloon fully on screen)
    const x = Phaser.Math.Between(40, width - 40);
    // Spawn below the divider (so it's fully masked by the depth 4 bottom zone)
    // and rises past the horizon.
    const balloon = new Balloon(this, x, this.dividerY + 60, this.speedTier);
    this.balloonsGroup.add(balloon);
    // MUST call launch() after adding to group so Physics Group doesn't reset velocity
    balloon.launch();
  }

  /**
   * Rotates the shooter to face the mouse pointer.
   * Phaser.Math.Angle.Between returns the angle in RADIANS between two points.
   * We add PI/2 (90°) because the shooter texture faces UP at 0 rotation,
   * but Phaser's angle system considers 0 to point RIGHT.
   */
  _aimShooter(pointer) {
    if (this.gameOver) return;
    // Only allow aiming into the balloon zone (upward — pointer above divider)
    // or along the full screen — we don't restrict aiming direction
    const angle = Phaser.Math.Angle.Between(
      this.shooter.x, this.shooter.y,
      pointer.x, pointer.y
    );
    // +PI/2 offset: rotate 90° so sprite's "up" aligns with the computed angle
    this.shooter.setRotation(angle + Math.PI / 2);
  }

  /**
   * Fires an arrow from the shooter's barrel tip toward the click point.
   */
  _fireArrow(pointer) {
    if (this.gameOver) return;
    initAudio();
    playShootSound();

    // Compute angle (radians) from shooter center to where the player clicked
    const angle = Phaser.Math.Angle.Between(
      this.shooter.x, this.shooter.y,
      pointer.x, pointer.y
    );

    // Spawn the arrow at the barrel tip (offset dynamically based on the aim angle)
    const dist = 40 * this.shooter.scaleY;
    const spawnX = this.shooter.x + Math.cos(angle) * dist;
    const spawnY = this.shooter.y + Math.sin(angle) * dist;
    
    const arrow = new Arrow(this, spawnX, spawnY, angle);
    this.arrowsGroup.add(arrow);
    // MUST call fire() after adding to group so Physics Group doesn't reset velocity
    arrow.fire();
  }

  /**
   * Called when an arrow overlaps a balloon.
   * Destroys both, increments score, plays pop animation.
   *
   * @param {Arrow}   arrow
   * @param {Balloon} balloon
   */
  _onHit(arrow, balloon) {
    const { x, y } = balloon;

    // Immediately remove both objects from the scene
    arrow.destroy();
    balloon.destroy();

    playPopSound();

    // ── Score ──────────────────────────────────────────────────
    this.score += 1;
    this.events.emit('scoreUpdate', this.score);  // → React HUD

    // ── Pop burst (expanding circle tween) ─────────────────────
    // A white circle rapidly grows and fades to simulate the balloon popping
    const pop = this.add.circle(x, y, 30, 0xffffff, 0.35);
    pop.setDepth(8);
    this.tweens.add({
      targets: pop,
      scaleX:  3,
      scaleY:  3,
      alpha:   0,
      duration: 300,
      ease: 'Quad.easeOut',
      onComplete: () => pop.destroy(),
    });

    // ── Floating "+1" score text ────────────────────────────────
    const pt = this.add.text(x, y - 20, '+1', {
      fontSize:        '24px',
      fontFamily:      'Orbitron, monospace',
      color:           '#f59e0b',
      stroke:          '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(9);

    this.tweens.add({
      targets:  pt,
      y:        y - 80,
      alpha:    0,
      duration: 700,
      ease:     'Quad.easeOut',
      onComplete: () => pt.destroy(),
    });

    // ── Confetti-like color particles ──────────────────────────
    const balloonColor = Phaser.Display.Color.IntegerToColor(balloon.tintTopLeft || 0xff4444);
    for (let i = 0; i < 5; i++) {
      const particle = this.add.circle(
        x + Phaser.Math.Between(-20, 20),
        y + Phaser.Math.Between(-10, 10),
        Phaser.Math.Between(3, 7),
        Phaser.Display.Color.ObjectToColor(balloonColor).color,
        0.9
      ).setDepth(8);
      this.tweens.add({
        targets:  particle,
        x:        particle.x + Phaser.Math.Between(-50, 50),
        y:        particle.y + Phaser.Math.Between(-60, 20),
        alpha:    0,
        duration: Phaser.Math.Between(400, 800),
        ease:     'Quad.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  /**
   * Fires every second.
   * - Updates the countdown timer displayed in the HUD
   * - Applies difficulty scaling every DIFFICULTY_INTERVAL seconds
   * - Ends the game when timer hits 0
   */
  _onSecondTick() {
    if (this.gameOver) return;

    this.timeLeft       -= 1;
    this.difficultyTick += 1;

    // Notify React HUD of the new time value
    this.events.emit('timerUpdate', this.timeLeft);

    // ── Difficulty Scaling ────────────────────────────────────
    // Every 15 seconds: shorten spawn delay & increase balloon speed tier
    if (this.difficultyTick % DIFFICULTY_INTERVAL === 0) {
      this.spawnInterval = Math.max(
        SPAWN_INTERVAL_MIN,
        this.spawnInterval - 180   // shave 180ms per tier
      );
      this._startSpawnTimer();     // restart timer with new interval
      this.speedTier += 1;         // Balloon constructor reads this for speed
    }

    // ── Game Over ─────────────────────────────────────────────
    if (this.timeLeft <= 0) {
      this._endGame();
    }
  }

  /** Cleans up and transitions to the GameOverScene */
  _endGame() {
    this.gameOver = true;
    this.spawnTimer.destroy();
    // Remove input listeners to prevent firing after game ends
    this.input.off('pointermove', this._aimShooter, this);
    this.input.off('pointerdown', this._fireArrow,  this);

    // Small dramatic pause before switching scenes
    this.time.delayedCall(600, () => {
      this.scene.start('GameOverScene', { score: this.score });
    });
  }

  /** Forcefully terminates the game session immediately */
  terminateGame() {
    if (this.gameOver) return;
    this.timeLeft = 0;
    this._endGame();
  }
}
