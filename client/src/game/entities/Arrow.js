import Phaser from 'phaser';

/**
 * Arrow entity class.
 * Fired from the shooter toward the mouse cursor.
 * Destroyed when it leaves the world bounds.
 *
 * Usage: new Arrow(scene, x, y, angle)
 * - angle: the rotation angle in radians (from Phaser.Math.Angle.Between)
 */
export default class Arrow extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, angle) {
    super(scene, x, y, 'arrow');

    scene.add.existing(this);
    scene.physics.add.existing(this);

    // Rotate the arrow sprite to match the firing direction
    this.setRotation(angle + Math.PI / 2); // +90° because arrow texture points UP at 0 rotation
    
    // Ensure arrows render above the bottom ground plane (Depth 4) and balloons (Depth 3)
    this.setDepth(5);
    
    this._launchAngle = angle;
  }

  /**
   * Applies physics properties. Must be called AFTER the sprite is added to the Scene's arrowsGroup,
   * otherwise the Group.add() method will overwrite the body velocity.
   */
  fire() {
    const ARROW_SPEED = 700;
    
    // velocityFromRotation calculates X/Y from the radians and writes directly into body.velocity
    this.scene.physics.velocityFromRotation(this._launchAngle, ARROW_SPEED, this.body.velocity);
    
    this.body.setCollideWorldBounds(false); // We handle boundary cleanup manually
    this.body.onWorldBounds = true;
  }

  /**
   * Called every frame. Destroys arrow if it exits the screen bounds.
   * This prevents memory leaks from uncollected arrow sprites.
   */
  update() {
    if (!this.scene) return;
    const { width, height } = this.scene.scale;
    if (this.x < -50 || this.x > width + 50 || this.y < -50 || this.y > height + 50) {
      this.destroy();
    }
  }
}
