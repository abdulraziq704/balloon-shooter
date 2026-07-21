/**
 * Phaser Game Configuration
 * Defines renderer, physics settings, and which scenes to include.
 * Scenes are loaded in order: PreloadScene → MainScene/GameOverScene.
 */
import Phaser from 'phaser';
import PreloadScene from './scenes/PreloadScene';
import MainScene from './scenes/MainScene';
import GameOverScene from './scenes/GameOverScene';

const config = {
  type: Phaser.AUTO,          // Use WebGL if available, fall back to Canvas
  parent: 'phaser-container', // Mount inside the div with this id
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#0d0d1a',
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },    // No gravity — balloons move via explicit velocity
      debug: false,          // Set to true to see hitboxes during development
    },
  },
  scene: [PreloadScene, MainScene, GameOverScene],
  scale: {
    mode: Phaser.Scale.RESIZE,           // Canvas fills parent div on resize
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};

export default config;
