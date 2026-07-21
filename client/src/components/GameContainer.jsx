import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import gameConfig from '../game/config';
import HUD from './HUD';
import GameOverScreen from './GameOverScreen';

/**
 * GameContainer
 * Mounts the Phaser game instance into a ref'd div.
 *
 * Key patterns:
 * - useRef for the div (avoids React re-renders causing Phaser remounts)
 * - useEffect cleanup destroys the Phaser instance (critical for React StrictMode
 *   which runs effects twice in development to catch side-effects)
 * - Score and timer state live in React here; Phaser scenes emit events
 *   that update this state so the React HUD layer stays in sync.
 */
export default function GameContainer({ onBackToMenu }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);   // Holds the Phaser.Game instance

  const [score,     setScore]     = useState(0);
  const [timeLeft,  setTimeLeft]  = useState(60);
  const [isGameOver, setIsGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    // Mount Phaser into the container div
    const config = {
      ...gameConfig,
      parent: containerRef.current, // Use the ref'd DOM node directly
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // ---- Listen to events from Phaser scenes ----

    // Wait for scenes to be created before subscribing
    game.events.on('ready', () => {
      const mainScene = game.scene.getScene('MainScene');

      if (mainScene) {
        // Score update: MainScene emits this whenever the player hits a balloon
        mainScene.events.on('scoreUpdate', (newScore) => {
          setScore(newScore);
        });

        // Timer update: MainScene emits this every second
        mainScene.events.on('timerUpdate', (seconds) => {
          setTimeLeft(seconds);
        });
      }
    });

    // Game over: GameOverScene emits this event on the global game emitter
    game.events.on('gameOver', ({ score: finalSc }) => {
      setFinalScore(finalSc);
      setIsGameOver(true);
    });

    // ---- Cleanup (runs on unmount or in StrictMode second render) ----
    return () => {
      game.destroy(true); // true = removes the canvas from DOM
      gameRef.current = null;
    };
  }, []); // Empty deps = run once on mount

  /** Restart: hide game-over overlay, restart MainScene */
  const handleRestart = () => {
    setIsGameOver(false);
    setScore(0);
    setTimeLeft(60);

    if (gameRef.current) {
      const goScene = gameRef.current.scene.getScene('GameOverScene');
      if (goScene) goScene.scene.stop();
      gameRef.current.scene.start('MainScene');

      // Re-attach event listeners after restart
      const mainScene = gameRef.current.scene.getScene('MainScene');
      if (mainScene) {
        mainScene.events.once('create', () => {
          mainScene.events.on('scoreUpdate', setScore);
          mainScene.events.on('timerUpdate', setTimeLeft);
        });
      }
    }
  };

  return (
    <div className="game-container" style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Phaser canvas mounts here */}
      <div ref={containerRef} id="phaser-container" style={{ width: '100%', height: '100%' }} />

      {/* React HUD overlay (score + timer) — pointer-events: none so clicks reach canvas */}
      {!isGameOver && <HUD score={score} timeLeft={timeLeft} />}

      {/* Game Over overlay */}
      {isGameOver && (
        <GameOverScreen
          score={finalScore}
          onRestart={handleRestart}
          onBack={onBackToMenu}
        />
      )}
    </div>
  );
}
