import Phaser from 'phaser';

/**
 * Balloon entity — a physics sprite that floats upward from the horizon line.
 *
 * Zone layout awareness:
 *   Balloons are spawned at y = dividerY (the 50% horizon) and move UPWARD.
 *   They are destroyed when they exit the top of the screen (y < -100).
 *   They should NEVER visually appear in the bottom shooter zone.
 *
 * @param {Phaser.Scene} scene      - Parent scene
 * @param {number}       x          - Spawn X position
 * @param {number}       y          - Spawn Y position (should be ~dividerY + 30)
 * @param {number}       speedTier  - Difficulty tier (0 = easy, increases over time)
 */
export default class Balloon extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, speedTier = 0) {
    // Pick a random balloon color from the pre-generated textures
    const colors = [
      'balloon_red', 'balloon_blue', 'balloon_green',
      'balloon_yellow', 'balloon_pink', 'balloon_purple',
    ];
    const texture = colors[Phaser.Math.Between(0, colors.length - 1)];

    super(scene, x, y, texture);

    // Register with the scene and enable Arcade Physics
    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Depth above background but below HUD/arrows
    this.setDepth(3);

    // Randomize balloon size for visual variety: 0.55 (tiny) to 1.25 (big)
    this._baseScale = Phaser.Math.FloatBetween(0.55, 1.25);
    this.setScale(this._baseScale);
    
    this._tierBoost = speedTier * 20;

    // Optional: slight wobble/sway added via a scene tween
    scene.tweens.add({
      targets:    this,
      x:          x + Phaser.Math.Between(-30, 30),
      duration:   Phaser.Math.Between(1200, 2400),
      yoyo:       true,
      repeat:     -1,
      ease:       'Sine.easeInOut',
    });
  }
  
  /**
   * Applies physics properties. Must be called AFTER the sprite is added to the Scene's balloonsGroup,
   * otherwise the Group.add() method will overwrite the body velocity.
   */
  launch() {
    this.body.setCircle(24 * this._baseScale, 8 * this._baseScale, 14 * this._baseScale);
    
    const speed = Phaser.Math.Between(65 + this._tierBoost, 140 + this._tierBoost);
    this.body.setVelocityY(-speed);
    
    const drift = Phaser.Math.Between(-18, 18);
    this.body.setVelocityX(drift);
  }

  /**
   * Called every frame by MainScene.update().
   * Self-destructs when the balloon drifts above the top of the screen.
   * This prevents accumulation of off-screen physics bodies (memory leak).
   */
  update() {
    if (this.y < -100) {
      this.destroy();
    }
  }
}
