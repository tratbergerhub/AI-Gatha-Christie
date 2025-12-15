import React from 'react';

function MainMenu({ onNewGame, onInstructions, onSettings, onCredits }) {
  const handleNewGame = () => {
    if (window.playSound) window.playSound.menuOpen();
    onNewGame();
  };

  const handleInstructions = () => {
    if (window.playSound) window.playSound.menuOpen();
    onInstructions();
  };

  const handleSettings = () => {
    if (window.playSound) window.playSound.menuOpen();
    onSettings();
  };

  const handleCredits = () => {
    if (window.playSound) window.playSound.menuOpen();
    onCredits();
  };

  return (
    <div className="screen active">
      <div className="main-menu">
        <div className="menu-header">
          <h1 className="game-title">DAS ASHFORD MANOR</h1>
          <h2 className="game-subtitle">MYSTERIUM</h2>
          <p className="game-tagline">Ein interaktives Krimispiel - England 1932</p>
        </div>

        <div className="menu-buttons">
          <button className="menu-btn menu-btn-primary" onClick={handleNewGame}>
            <span className="btn-icon">🔍</span>
            <span className="btn-text">Neues Spiel Starten</span>
          </button>

          <button className="menu-btn" onClick={handleInstructions}>
            <span className="btn-icon">📖</span>
            <span className="btn-text">Spielanleitung</span>
          </button>

          <button className="menu-btn" onClick={handleSettings}>
            <span className="btn-icon">⚙️</span>
            <span className="btn-text">Einstellungen</span>
          </button>

          <button className="menu-btn" onClick={handleCredits}>
            <span className="btn-icon">ℹ️</span>
            <span className="btn-text">Über das Spiel</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default MainMenu;
