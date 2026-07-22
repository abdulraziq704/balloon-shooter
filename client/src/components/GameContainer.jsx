import { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import gameConfig from '../game/config';
import HUD from './HUD';
import GameOverScreen from './GameOverScreen';
import { setMute, getMute } from '../game/audio';

/**
 * GameContainer
 * Mounts the Phaser game instance into a ref'd div.
 */
export default function GameContainer({ onBackToMenu }) {
  const containerRef = useRef(null);
  const gameRef      = useRef(null);   // Holds the Phaser.Game instance

  const [score,     setScore]     = useState(0);
  const [timeLeft,  setTimeLeft]  = useState(60);
  const [isGameOver, setIsGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isMuted,    setIsMuted]    = useState(getMute());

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

  /** Toggle sound mute state */
  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setMute(nextMuted);
  };

  /** Instantly terminate the current game session */
  const handleTerminateGame = () => {
    if (gameRef.current) {
      const mainScene = gameRef.current.scene.getScene('MainScene');
      if (mainScene) {
        mainScene.terminateGame();
      }
    }
  };

  return (
    <div className="game-container" style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Phaser canvas mounts here */}
      <div ref={containerRef} id="phaser-container" style={{ width: '100%', height: '100%' }} />

      {/* React HUD overlay (score + timer) — pointer-events: none so clicks reach canvas */}
      {!isGameOver && <HUD score={score} timeLeft={timeLeft} />}

      {/* Bottom controls overlay (Sound toggle + Terminate button) */}
      {!isGameOver && (
        <div className="hud-bottom-bar">
          <button 
            className={`hud-btn-circular ${isMuted ? 'muted' : ''}`}
            onClick={handleToggleMute}
            title={isMuted ? "Unmute Sound" : "Mute Sound"}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
          <button 
            className="hud-btn-terminate"
            onClick={handleTerminateGame}
            title="Terminate Game"
          >
            ⏹ Terminate
          </button>
        </div>
      )}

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
