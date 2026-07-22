import Phaser from 'phaser';

/**
 * PreloadScene
 * Generates all game textures programmatically — no external image files needed.
 * Runs before MainScene; starts MainScene when done.
 */
export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' });
  }

  preload() {
    // Load the custom scene background asset from the public/images folder
    this.load.image('main_roof', '/images/scene.png');
    this.load.image('arrow_img', 'arrow_img.png');
  }

  create() {
    // ---- Balloon Textures (6 colors) ----
    // Each balloon: a glossy ellipse with shine highlight + knot + string
    const balloonColors = [
      { key: 'balloon_red',    color: 0xff4444, shine: 0xff8888 },
      { key: 'balloon_blue',   color: 0x4488ff, shine: 0x88bbff },
      { key: 'balloon_green',  color: 0x44cc77, shine: 0x88eebb },
      { key: 'balloon_yellow', color: 0xffcc00, shine: 0xffe866 },
      { key: 'balloon_pink',   color: 0xff77cc, shine: 0xffbbee },
      { key: 'balloon_purple', color: 0xaa55ff, shine: 0xcc99ff },
    ];

    balloonColors.forEach(({ key, color, shine }) => {
      const gfx = this.make.graphics({ x: 0, y: 0, add: false });
      // Main balloon body — rounded ellipse centered at y=38 (7px margin at top prevents clipping)
      gfx.fillStyle(color, 1);
      gfx.fillEllipse(32, 38, 54, 62);
      // Glossy highlight on upper-left for a 3D look
      gfx.fillStyle(shine, 0.45);
      gfx.fillEllipse(23, 24, 16, 20);
      // Small top specular dot
      gfx.fillStyle(0xffffff, 0.45);
      gfx.fillCircle(26, 20, 4);
      // Knot at bottom of balloon
      gfx.fillStyle(color, 1);
      gfx.fillTriangle(27, 68, 37, 68, 32, 77);
      // Thin string below knot
      gfx.lineStyle(1.5, 0xaaaaaa, 0.7);
      gfx.lineBetween(32, 77, 32, 92);
      // Bake into a reusable texture (64x96 prevents top/bottom edge clipping)
      gfx.generateTexture(key, 64, 96);
      gfx.destroy();
    });

    // ---- Shooter Texture ----
    // A sleek cannon/crossbow pointing UP. Origin will be set to (0.5, 1) in MainScene
    // so rotation pivots at the base of the barrel.
    const shooterGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Base (square platform)
    shooterGfx.fillStyle(0x4c1d95, 1);
    shooterGfx.fillRect(8, 36, 24, 14);
    // Body
    shooterGfx.fillStyle(0x7c3aed, 1);
    shooterGfx.fillRect(13, 18, 14, 22);
    // Barrel tip (inner lighter)
    shooterGfx.fillStyle(0xa855f7, 1);
    shooterGfx.fillRect(16, 0, 8, 22);
    // Barrel hole
    shooterGfx.fillStyle(0x1e0a3c, 1);
    shooterGfx.fillRect(18, 2, 4, 8);
    // Grip detail
    shooterGfx.fillStyle(0x5b21b6, 1);
    shooterGfx.fillRect(11, 30, 18, 6);
    shooterGfx.generateTexture('shooter', 40, 50);
    shooterGfx.destroy();

    // ---- Arrow Texture ----
    // A thin arrow pointing UP at 0° rotation
    const arrowGfx = this.make.graphics({ x: 0, y: 0, add: false });
    // Arrowhead (triangular tip)
    arrowGfx.fillStyle(0xfbbf24, 1);
    arrowGfx.fillTriangle(5, 0, 0, 14, 10, 14);
    // Shaft
    arrowGfx.fillStyle(0xf59e0b, 1);
    arrowGfx.fillRect(4, 13, 3, 22);
    // Tail feathers
    arrowGfx.fillStyle(0xfde68a, 0.8);
    arrowGfx.fillTriangle(3, 34, 0, 38, 5, 35);
    arrowGfx.fillTriangle(7, 34, 10, 38, 5, 35);
    arrowGfx.generateTexture('arrow', 11, 38);
    arrowGfx.destroy();

    // ---- Ground / Platform Texture (1×1 pixel, tiled) ----
    // We'll draw the full ground strip in MainScene using a Graphics object,
    // but we create a small repeating tile here for variety.
    const groundGfx = this.make.graphics({ x: 0, y: 0, add: false });
    groundGfx.fillStyle(0x1a0a2e, 1);
    groundGfx.fillRect(0, 0, 4, 4);
    groundGfx.fillStyle(0x2d0f5e, 0.5);
    groundGfx.fillRect(0, 0, 2, 2);
    groundGfx.generateTexture('ground_tile', 4, 4);
    groundGfx.destroy();

    // ---- Transition to MainScene ----
    this.scene.start('MainScene');
  }
}
